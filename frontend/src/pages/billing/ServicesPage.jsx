import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { CheckCircle2, ClipboardList, Edit, Play, Plus, Sparkles, Trash2, XCircle } from 'lucide-react';
import { billingService } from '../../services/operationsService';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const CATEGORY_OPTIONS = [
  { value: 'laundry', label: 'Laundry' },
  { value: 'airport_pickup', label: 'Airport Pickup' },
  { value: 'room_service', label: 'Room Service' },
  { value: 'extra_bed', label: 'Extra Bed' },
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'spa', label: 'Spa & Wellness' },
  { value: 'parking', label: 'Parking' },
  { value: 'other', label: 'Other' },
];

const REQUEST_STATUS_OPTIONS = [
  { value: 'requested', label: 'Requested' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const REQUEST_STATUS_VARIANT = {
  requested: 'warning',
  confirmed: 'info',
  in_progress: 'gold',
  completed: 'success',
  cancelled: 'danger',
};

export default function ServicesPage() {
  const { user } = useSelector((state) => state.auth);
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';
  const permissions = user?.permissions || [];
  const canManageCatalog = user?.role === 'super_admin' || permissions.includes('service.manage');
  const canManageRequests = user?.role === 'super_admin' || permissions.includes('payment.manage');

  const [activeTab, setActiveTab] = useState('requests');
  const [services, setServices] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingReqId, setUpdatingReqId] = useState('');
  const [search, setSearch] = useState('');
  const [reqStatusFilter, setReqStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    name: '',
    category: 'room_service',
    price: 0,
    taxable: true,
    isActive: true,
    description: '',
  });

  const loadServices = async () => {
    setLoading(true);
    try {
      const res = await billingService.listServices({ limit: 100 });
      setServices(res.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const loadRequests = async () => {
    setRequestsLoading(true);
    try {
      const res = await billingService.listServiceRequests({
        limit: 100,
        ...(reqStatusFilter ? { status: reqStatusFilter } : {}),
      });
      setRequests(res.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load guest service requests');
    } finally {
      setRequestsLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, [hotel?._id]);

  useEffect(() => {
    loadRequests();
  }, [hotel?._id, reqStatusFilter]);

  const openModal = (svc = null) => {
    setEditing(svc);
    if (svc) {
      setForm({
        name: svc.name || '',
        category: svc.category || 'other',
        price: svc.price ?? 0,
        taxable: svc.taxable ?? true,
        isActive: svc.isActive ?? true,
        description: svc.description || '',
      });
    } else {
      setForm({ name: '', category: 'room_service', price: 0, taxable: true, isActive: true, description: '' });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editing) {
        await billingService.updateService(editing._id, payload);
        toast.success('Service updated');
      } else {
        await billingService.createService(payload);
        toast.success('Service added to catalog');
      }
      setModalOpen(false);
      loadServices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await billingService.deleteService(deleteTarget._id);
      toast.success('Service deactivated');
      loadServices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
    setDeleteTarget(null);
  };

  const handleUpdateRequestStatus = async (reqDoc, nextStatus) => {
    setUpdatingReqId(reqDoc._id);
    try {
      await billingService.updateServiceRequest(reqDoc._id, { status: nextStatus });
      toast.success(`Request marked "${nextStatus.replace(/_/g, ' ')}"`);
      loadRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update service request');
    } finally {
      setUpdatingReqId('');
    }
  };

  const openRequestsCount = requests.filter((r) => ['requested', 'confirmed', 'in_progress'].includes(r.status)).length;

  const filteredServices = services.filter((s) =>
    !search || s.name?.toLowerCase().includes(search.toLowerCase()) || s.category?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredRequests = requests.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.serviceName?.toLowerCase().includes(q) ||
      r.guestId?.firstName?.toLowerCase().includes(q) ||
      r.guestId?.lastName?.toLowerCase().includes(q) ||
      r.reservationId?.reservationNumber?.toLowerCase().includes(q) ||
      r.stayId?.roomId?.roomNumber?.toLowerCase().includes(q)
    );
  });

  const catalogColumns = [
    { key: 'name', label: 'Service Name', render: (s) => <span className="font-semibold text-[#0F1E36]">{s.name}</span> },
    {
      key: 'category',
      label: 'Category',
      render: (s) => <span className="capitalize">{String(s.category || '').replace(/_/g, ' ')}</span>,
    },
    {
      key: 'price',
      label: 'Unit Rate',
      render: (s) => `${currency} ${Number(s.price || 0).toFixed(2)}`,
    },
    {
      key: 'taxable',
      label: 'Taxable',
      render: (s) => <Badge variant={s.taxable ? 'info' : 'neutral'}>{s.taxable ? 'Taxable' : 'Exempt'}</Badge>,
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (s) => <Badge variant={s.isActive ? 'success' : 'warning'}>{s.isActive ? 'Active' : 'Inactive'}</Badge>,
    },
    ...(canManageCatalog
      ? [
          {
            key: 'actions',
            label: 'Actions',
            render: (s) => (
              <div className="flex gap-1.5">
                <Button size="sm" variant="outline" onClick={() => openModal(s)}>
                  <Edit className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setDeleteTarget(s)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const requestColumns = [
    {
      key: 'serviceName',
      label: 'Requested Service',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#0F1E36]">
            {r.serviceName} <span className="text-xs font-normal text-[#64748B]">×{r.quantity || 1}</span>
          </p>
          {r.notes && <p className="max-w-xs truncate text-xs text-[#64748B]">{r.notes}</p>}
        </div>
      ),
    },
    {
      key: 'guest',
      label: 'Guest & Room',
      render: (r) => (
        <div className="text-xs">
          <p className="font-semibold text-[#0F1E36]">
            {r.guestId?.firstName} {r.guestId?.lastName}
          </p>
          <p className="text-[#64748B]">
            Room {r.stayId?.roomId?.roomNumber || '—'} • {r.reservationId?.reservationNumber || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'total',
      label: 'Charge',
      render: (r) => `${currency} ${Number(r.total || 0).toFixed(2)}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge variant={REQUEST_STATUS_VARIANT[r.status] || 'neutral'}>
          {String(r.status || 'requested').replace(/_/g, ' ')}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Requested At',
      render: (r) => (
        <span className="text-xs text-[#64748B]">{new Date(r.createdAt).toLocaleString()}</span>
      ),
    },
    ...(canManageRequests
      ? [
          {
            key: 'actions',
            label: 'Fulfillment',
            render: (r) => {
              const busy = updatingReqId === r._id;
              if (r.status === 'completed' || r.status === 'cancelled') {
                return <span className="text-xs text-[#64748B]">Closed</span>;
              }
              return (
                <div className="flex flex-wrap gap-1.5">
                  {r.status === 'requested' && (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={busy}
                      onClick={() => handleUpdateRequestStatus(r, 'confirmed')}
                    >
                      Confirm
                    </Button>
                  )}
                  {['requested', 'confirmed'].includes(r.status) && (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={busy}
                      onClick={() => handleUpdateRequestStatus(r, 'in_progress')}
                    >
                      <Play className="h-3.5 w-3.5" />
                      Start
                    </Button>
                  )}
                  <Button
                    size="sm"
                    className="bg-emerald-700 text-white hover:bg-emerald-800"
                    loading={busy}
                    onClick={() => handleUpdateRequestStatus(r, 'completed')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Complete
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600"
                    aria-label="Cancel service request"
                    loading={busy}
                    onClick={() => handleUpdateRequestStatus(r, 'cancelled')}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            },
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guest Services & Add-On Catalog"
        subtitle="Fulfill active-stay guest service requests and manage billable hotel amenities"
        actions={
          canManageCatalog && (
            <Button className="bg-[#0F1E36] text-white hover:bg-[#193056]" onClick={() => openModal(null)}>
              <Plus className="h-4 w-4" />
              Add Service
            </Button>
          )
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5E2DA] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'requests' ? 'bg-[#0F1E36] text-white' : 'bg-white text-[#64748B] hover:text-[#0F1E36]'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Guest Service Requests
          {openRequestsCount > 0 && (
            <span className="rounded-full bg-[#C89B3C] px-2 py-0.5 text-[11px] font-bold text-[#0F1E36]">
              {openRequestsCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'catalog' ? 'bg-[#0F1E36] text-white' : 'bg-white text-[#64748B] hover:text-[#0F1E36]'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Service Catalog ({services.length})
        </button>
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={activeTab === 'requests' ? 'Search by guest, room, reservation, or service...' : 'Search services...'}
        onReset={() => {
          setSearch('');
          setReqStatusFilter('');
        }}
      >
        {activeTab === 'requests' && (
          <Select
            value={reqStatusFilter}
            onChange={(e) => setReqStatusFilter(e.target.value)}
            placeholder="All Statuses"
            options={REQUEST_STATUS_OPTIONS}
          />
        )}
      </FilterBar>

      {activeTab === 'requests' ? (
        requestsLoading ? (
          <LoadingSkeleton rows={4} />
        ) : filteredRequests.length === 0 ? (
          <EmptyState
            title="No guest service requests"
            description="Service requests placed by checked-in guests from the Customer Portal will appear here."
          />
        ) : (
          <Table columns={requestColumns} data={filteredRequests} keyField="_id" />
        )
      ) : loading ? (
        <LoadingSkeleton rows={4} />
      ) : filteredServices.length === 0 ? (
        <EmptyState
          title="No services configured"
          description="Add hotel services so front-desk staff and guests can order amenities directly to folios."
          action={
            canManageCatalog && (
              <Button onClick={() => openModal(null)} className="bg-[#0F1E36] text-white">
                <Sparkles className="h-4 w-4" />
                Create Service
              </Button>
            )
          }
        />
      ) : (
        <Table columns={catalogColumns} data={filteredServices} keyField="_id" />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Service' : 'Add Hotel Service'} maxWidth="max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Service Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              options={CATEGORY_OPTIONS}
              placeholder=""
            />
            <Input
              label={`Rate (${currency})`}
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              required
            />
          </div>
          <Textarea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <div className="flex gap-6 text-sm text-[#0F1E36]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.taxable}
                onChange={(e) => setForm((f) => ({ ...f, taxable: e.target.checked }))}
              />
              Apply Hotel Tax
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              />
              Active
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white">
              Save Service
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Service"
        message={`Remove "${deleteTarget?.name}" from the service catalog?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
