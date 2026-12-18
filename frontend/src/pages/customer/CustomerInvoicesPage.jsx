import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CreditCard, FileText } from 'lucide-react';
import { customerService } from '../../services/customerService';
import PageHeader from '../../components/layout/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import InvoicePreview from '../../components/billing/InvoicePreview';
import PaymentModal from '../../components/billing/PaymentModal';

export default function CustomerInvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [payTarget, setPayTarget] = useState(null);
  const [paying, setPaying] = useState(false);

  const loadInvoices = () => {
    setLoading(true);
    customerService
      .listInvoices({ limit: 50 })
      .then((res) => setInvoices(res.data || []))
      .catch((err) => toast.error(err.message || 'Unable to load invoices'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const openDetail = async (inv) => {
    try {
      const res = await customerService.getInvoiceById(inv._id);
      setDetail(res.data);
      setPreviewOpen(true);
    } catch (err) {
      toast.error(err.message || 'Unable to load invoice details');
    }
  };

  const handlePay = async (payload) => {
    setPaying(true);
    try {
      await customerService.recordPayment(payload);
      toast.success('Payment recorded successfully');
      setPayTarget(null);
      loadInvoices();
      if (detail?.invoice?._id === payload.invoiceId) {
        const res = await customerService.getInvoiceById(payload.invoiceId);
        setDetail(res.data);
      }
    } catch (err) {
      toast.error(err.message || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #', render: (i) => <span className="font-bold text-[#0F1E36]">{i.invoiceNumber}</span> },
    { key: 'hotel', label: 'Property', render: (i) => i.hotelId?.hotelName || '—' },
    {
      key: 'totalAmount',
      label: 'Total',
      render: (i) => `${i.hotelId?.currency || 'USD'} ${Number(i.totalAmount || 0).toFixed(2)}`,
    },
    {
      key: 'balanceDue',
      label: 'Balance Due',
      render: (i) => (
        <span className={i.balanceDue > 0 ? 'font-bold text-[#C89B3C]' : 'text-emerald-700'}>
          {i.hotelId?.currency || 'USD'} {Number(i.balanceDue || 0).toFixed(2)}
        </span>
      ),
    },
    { key: 'status', label: 'Status', render: (i) => <StatusBadge status={i.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (i) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openDetail(i)}>
            <FileText className="h-3.5 w-3.5" />
            View Folio
          </Button>
          {i.balanceDue > 0 && i.status !== 'cancelled' && (
            <Button size="sm" variant="primary" onClick={() => setPayTarget(i)}>
              <CreditCard className="h-3.5 w-3.5" />
              Pay Now
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Invoices & Folios"
        subtitle="Inspect itemized room and service charges, print receipts, and settle open balances"
      />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : invoices.length === 0 ? (
        <EmptyState
          title="No invoices found"
          description="Invoices generated for your reservations and stays will appear here."
        />
      ) : (
        <Table columns={columns} data={invoices} keyField="_id" />
      )}

      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Guest Folio" maxWidth="max-w-3xl">
        <InvoicePreview
          invoice={detail?.invoice}
          items={detail?.items || []}
          hotel={detail?.invoice?.hotelId}
        />
      </Modal>

      <PaymentModal
        isOpen={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        invoice={payTarget}
        currency={payTarget?.hotelId?.currency || 'USD'}
        onSubmit={handlePay}
        saving={paying}
      />
    </div>
  );
}
