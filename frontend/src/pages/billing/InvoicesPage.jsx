import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { CreditCard, FileText, Plus, Percent } from 'lucide-react';
import { fetchInvoiceDetail, fetchInvoices } from '../../redux/invoiceSlice';
import { recordPayment } from '../../redux/paymentSlice';
import { billingService } from '../../services/operationsService';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Select from '../../components/common/Select';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import InvoicePreview from '../../components/billing/InvoicePreview';
import PaymentModal from '../../components/billing/PaymentModal';

export default function InvoicesPage() {
  const dispatch = useDispatch();
  const { items: invoices, currentDetail: selectedDetail, loading } = useSelector((state) => state.invoices);
  const { saving: paying } = useSelector((state) => state.payments);
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [services, setServices] = useState([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [chargeOpen, setChargeOpen] = useState(false);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState(null);

  const [chargeForm, setChargeForm] = useState({
    serviceId: '',
    description: '',
    quantity: 1,
    unitPrice: 0,
    taxable: true,
  });
  const [discountVal, setDiscountVal] = useState(0);

  useEffect(() => {
    dispatch(fetchInvoices({ status: statusFilter || undefined, limit: 100 }));
    billingService.listServices({ isActive: true, limit: 100 }).then((r) => setServices(r.data?.data || [])).catch(() => {});
  }, [dispatch, statusFilter, hotel?._id]);

  const openInvoiceDetail = async (inv) => {
    setActiveInvoice(inv);
    await dispatch(fetchInvoiceDetail(inv._id));
    setPreviewOpen(true);
  };

  const handleRecordPayment = async (payload) => {
    const res = await dispatch(recordPayment(payload));
    if (!res.error) {
      toast.success('Payment recorded');
      setPaymentOpen(false);
      dispatch(fetchInvoices({ status: statusFilter || undefined, limit: 100 }));
      if (activeInvoice) dispatch(fetchInvoiceDetail(activeInvoice._id));
    } else {
      toast.error(res.payload || 'Payment failed');
    }
  };

  const handleAddCharge = async (e) => {
    e.preventDefault();
    if (!activeInvoice) return;
    try {
      await billingService.addInvoiceItem(activeInvoice._id, {
        serviceId: chargeForm.serviceId || undefined,
        description: chargeForm.description || undefined,
        quantity: Number(chargeForm.quantity),
        unitPrice: chargeForm.serviceId ? undefined : Number(chargeForm.unitPrice),
        taxable: chargeForm.taxable,
      });
      toast.success('Charge added to folio');
      setChargeOpen(false);
      dispatch(fetchInvoices({ status: statusFilter || undefined, limit: 100 }));
      dispatch(fetchInvoiceDetail(activeInvoice._id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add charge');
    }
  };

  const handleApplyDiscount = async (e) => {
    e.preventDefault();
    if (!activeInvoice) return;
    try {
      await billingService.applyDiscount(activeInvoice._id, Number(discountVal));
      toast.success('Discount applied');
      setDiscountOpen(false);
      dispatch(fetchInvoices({ status: statusFilter || undefined, limit: 100 }));
      dispatch(fetchInvoiceDetail(activeInvoice._id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply discount');
    }
  };

  const filtered = invoices.filter((inv) => {
    const q = search.toLowerCase();
    const guest = `${inv.guestId?.firstName || ''} ${inv.guestId?.lastName || ''}`.toLowerCase();
    return !q || inv.invoiceNumber?.toLowerCase().includes(q) || guest.includes(q);
  });

  const columns = [
    {
      key: 'invoiceNumber',
      label: 'Invoice #',
      render: (inv) => <span className="font-bold text-[#0F1E36]">{inv.invoiceNumber}</span>,
    },
    {
      key: 'guest',
      label: 'Guest',
      render: (inv) => `${inv.guestId?.firstName || ''} ${inv.guestId?.lastName || ''}`.trim() || 'Guest',
    },
    {
      key: 'totalAmount',
      label: 'Total',
      render: (inv) => `${currency} ${Number(inv.totalAmount || 0).toFixed(2)}`,
    },
    {
      key: 'balanceDue',
      label: 'Balance Due',
      render: (inv) => (
        <span className={inv.balanceDue > 0 ? 'font-bold text-[#C89B3C]' : 'text-emerald-700'}>
          {currency} {Number(inv.balanceDue || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (inv) => (
        <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'partially_paid' ? 'warning' : 'danger'}>
          {String(inv.status || '').replace(/_/g, ' ')}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Folio Actions',
      render: (inv) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openInvoiceDetail(inv)}>
            <FileText className="h-3.5 w-3.5" />
            View
          </Button>
          {inv.balanceDue > 0 && (
            <Button
              size="sm"
              className="bg-[#0F1E36] text-white"
              onClick={() => {
                setActiveInvoice(inv);
                setPaymentOpen(true);
              }}
            >
              <CreditCard className="h-3.5 w-3.5" />
              Pay
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guest Folios & Invoices"
        subtitle="Manage stay charges, extra services, discounts, taxes, and printable receipts"
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by invoice # or guest name..."
        onReset={() => {
          setSearch('');
          setStatusFilter('');
        }}
      >
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          placeholder="All Statuses"
          options={[
            { value: 'issued', label: 'Issued / Unpaid' },
            { value: 'partially_paid', label: 'Partially Paid' },
            { value: 'paid', label: 'Paid' },
          ]}
        />
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No invoices found"
          description="Invoices are automatically generated on guest check-in."
        />
      ) : (
        <Table columns={columns} data={filtered} keyField="_id" />
      )}

      <Modal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Guest Folio & Line Items"
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setChargeForm({ serviceId: '', description: '', quantity: 1, unitPrice: 0, taxable: true });
                setChargeOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Service Charge
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setDiscountVal(selectedDetail?.invoice?.discount || activeInvoice?.discount || 0);
                setDiscountOpen(true);
              }}
            >
              <Percent className="h-3.5 w-3.5" />
              Apply Discount
            </Button>
            {(selectedDetail?.invoice?.balanceDue ?? activeInvoice?.balanceDue) > 0 && (
              <Button
                size="sm"
                className="bg-[#0F1E36] text-white"
                onClick={() => setPaymentOpen(true)}
              >
                <CreditCard className="h-3.5 w-3.5" />
                Record Payment
              </Button>
            )}
          </div>
          <InvoicePreview
            invoice={selectedDetail?.invoice || activeInvoice}
            items={selectedDetail?.items || []}
            hotel={hotel}
          />
        </div>
      </Modal>

      <Modal isOpen={chargeOpen} onClose={() => setChargeOpen(false)} title="Add Charge to Folio" maxWidth="max-w-md">
        <form onSubmit={handleAddCharge} className="space-y-4">
          <Select
            label="Catalog Service (Optional)"
            value={chargeForm.serviceId}
            onChange={(e) => {
              const svc = services.find((s) => s._id === e.target.value);
              setChargeForm((f) => ({
                ...f,
                serviceId: e.target.value,
                description: svc ? svc.name : f.description,
                unitPrice: svc ? svc.price : f.unitPrice,
              }));
            }}
            placeholder="Custom Ad-Hoc Charge"
            options={services.map((s) => ({
              value: s._id,
              label: `${s.name} (${currency} ${Number(s.price).toFixed(2)})`,
            }))}
          />
          {!chargeForm.serviceId && (
            <>
              <Input
                label="Description"
                value={chargeForm.description}
                onChange={(e) => setChargeForm((f) => ({ ...f, description: e.target.value }))}
                required
              />
              <Input
                label={`Unit Price (${currency})`}
                type="number"
                step="0.01"
                min="0"
                value={chargeForm.unitPrice}
                onChange={(e) => setChargeForm((f) => ({ ...f, unitPrice: e.target.value }))}
                required
              />
            </>
          )}
          <Input
            label="Quantity"
            type="number"
            min="1"
            value={chargeForm.quantity}
            onChange={(e) => setChargeForm((f) => ({ ...f, quantity: e.target.value }))}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setChargeOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-[#0F1E36] text-white">
              Add Charge
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={discountOpen} onClose={() => setDiscountOpen(false)} title="Apply Folio Discount" maxWidth="max-w-sm">
        <form onSubmit={handleApplyDiscount} className="space-y-4">
          <Input
            label={`Discount Amount (${currency})`}
            type="number"
            step="0.01"
            min="0"
            value={discountVal}
            onChange={(e) => setDiscountVal(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setDiscountOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-[#0F1E36] text-white">
              Apply Discount
            </Button>
          </div>
        </form>
      </Modal>

      <PaymentModal
        isOpen={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        invoice={selectedDetail?.invoice && selectedDetail.invoice._id === activeInvoice?._id ? selectedDetail.invoice : activeInvoice}
        currency={currency}
        onSubmit={handleRecordPayment}
        saving={paying}
      />
    </div>
  );
}
