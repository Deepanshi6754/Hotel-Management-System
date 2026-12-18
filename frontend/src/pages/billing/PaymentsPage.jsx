import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { RotateCcw } from 'lucide-react';
import { fetchPayments } from '../../redux/paymentSlice';
import { billingService } from '../../services/operationsService';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function PaymentsPage() {
  const dispatch = useDispatch();
  const { items: payments, loading } = useSelector((state) => state.payments);
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [methodFilter, setMethodFilter] = useState('');
  const [search, setSearch] = useState('');
  const [refundTarget, setRefundTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchPayments({ method: methodFilter || undefined, limit: 100 }));
  }, [dispatch, methodFilter, hotel?._id]);

  const handleRefund = async () => {
    if (!refundTarget) return;
    try {
      await billingService.refundPayment(refundTarget._id);
      toast.success('Payment refunded and invoice balance updated');
      dispatch(fetchPayments({ method: methodFilter || undefined, limit: 100 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refund failed');
    }
    setRefundTarget(null);
  };

  const filtered = payments.filter((p) => {
    const q = search.toLowerCase();
    const guest = `${p.guestId?.firstName || ''} ${p.guestId?.lastName || ''}`.toLowerCase();
    return (
      !q ||
      guest.includes(q) ||
      p.invoiceId?.invoiceNumber?.toLowerCase().includes(q) ||
      p.transactionReference?.toLowerCase().includes(q)
    );
  });

  const columns = [
    {
      key: 'paidAt',
      label: 'Date',
      render: (p) => new Date(p.paidAt || p.createdAt).toLocaleString(),
    },
    {
      key: 'invoice',
      label: 'Invoice #',
      render: (p) => <span className="font-semibold text-[#0F1E36]">{p.invoiceId?.invoiceNumber || '—'}</span>,
    },
    {
      key: 'guest',
      label: 'Guest',
      render: (p) => `${p.guestId?.firstName || ''} ${p.guestId?.lastName || ''}`.trim() || 'Guest',
    },
    {
      key: 'method',
      label: 'Method',
      render: (p) => <span className="capitalize">{String(p.method || '').replace(/_/g, ' ')}</span>,
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (p) => (
        <span className="font-bold text-[#0F1E36]">
          {currency} {Number(p.amount || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (p) => (
        <Badge variant={p.status === 'completed' ? 'success' : p.status === 'refunded' ? 'warning' : 'neutral'}>
          {p.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (p) =>
        p.status === 'completed' ? (
          <Button size="sm" variant="outline" onClick={() => setRefundTarget(p)}>
            <RotateCcw className="h-3.5 w-3.5" />
            Refund
          </Button>
        ) : (
          <span className="text-xs text-[#64748B]">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment Transactions"
        subtitle="Audit all settled guest receipts, payment methods, and refunds"
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by guest, invoice #, or reference..."
        onReset={() => {
          setSearch('');
          setMethodFilter('');
        }}
      >
        <Select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          placeholder="All Methods"
          options={[
            { value: 'cash', label: 'Cash' },
            { value: 'card', label: 'Card' },
            { value: 'upi', label: 'UPI' },
            { value: 'bank_transfer', label: 'Bank Transfer' },
            { value: 'online', label: 'Online' },
          ]}
        />
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No payments recorded"
          description="Payments recorded on invoices or during guest check-out will appear here."
        />
      ) : (
        <Table columns={columns} data={filtered} keyField="_id" />
      )}

      <ConfirmDialog
        isOpen={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        onConfirm={handleRefund}
        title="Refund Payment"
        message={`Refund ${currency} ${Number(refundTarget?.amount || 0).toFixed(2)} for invoice ${refundTarget?.invoiceId?.invoiceNumber || ''}?`}
        confirmLabel="Confirm Refund"
      />
    </div>
  );
}
