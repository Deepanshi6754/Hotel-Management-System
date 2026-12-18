import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { customerService } from '../../services/customerService';
import PageHeader from '../../components/layout/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerService
      .listPayments({ limit: 50 })
      .then((res) => setPayments(res.data || []))
      .catch((err) => toast.error(err.message || 'Unable to load payment history'))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'paidAt', label: 'Date', render: (p) => new Date(p.paidAt || p.createdAt).toLocaleString() },
    { key: 'hotel', label: 'Hotel', render: (p) => p.hotelId?.hotelName || '—' },
    { key: 'invoice', label: 'Invoice #', render: (p) => p.invoiceId?.invoiceNumber || '—' },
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
          {p.hotelId?.currency || 'USD'} {Number(p.amount || 0).toFixed(2)}
        </span>
      ),
    },
    { key: 'reference', label: 'Reference', render: (p) => p.transactionReference || '—' },
    { key: 'status', label: 'Status', render: (p) => <StatusBadge status={p.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment History"
        subtitle="View all settled receipts and refunds across your hotel stays"
      />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payments recorded yet"
          description="Payments made toward your hotel folios will appear here."
        />
      ) : (
        <Table columns={columns} data={payments} keyField="_id" />
      )}
    </div>
  );
}
