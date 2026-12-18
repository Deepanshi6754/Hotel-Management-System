import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Plus, Wrench } from 'lucide-react';
import {
  createMaintenanceRequest,
  fetchMaintenanceRequests,
  updateMaintenanceRequest,
} from '../../redux/maintenanceSlice';
import { fetchRooms } from '../../redux/roomSlice';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import MaintenanceCard from '../../components/operations/MaintenanceCard';

export default function MaintenancePage() {
  const dispatch = useDispatch();
  const { items: tickets, loading, saving } = useSelector((state) => state.maintenance);
  const { items: rooms } = useSelector((state) => state.rooms);
  const { current: hotel } = useSelector((state) => state.hotel);

  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    roomId: '',
    issue: 'plumbing',
    title: '',
    description: '',
    priority: 'medium',
  });

  useEffect(() => {
    dispatch(fetchMaintenanceRequests({ status: statusFilter || undefined, limit: 100 }));
    dispatch(fetchRooms({ limit: 100 }));
  }, [dispatch, statusFilter, hotel?._id]);

  const handleTransition = async (id, status) => {
    const res = await dispatch(updateMaintenanceRequest({ id, payload: { status } }));
    if (!res.error) {
      toast.success(`Ticket updated to ${status.replace(/_/g, ' ')}`);
      dispatch(fetchRooms({ limit: 100 }));
    } else {
      toast.error(res.payload || 'Update failed');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await dispatch(createMaintenanceRequest(form));
    if (!res.error) {
      toast.success('Maintenance ticket logged');
      setModalOpen(false);
      setForm({ roomId: '', issue: 'plumbing', title: '', description: '', priority: 'medium' });
      dispatch(fetchRooms({ limit: 100 }));
    } else {
      toast.error(res.payload || 'Failed to log ticket');
    }
  };

  const filtered = tickets.filter((t) => {
    const q = search.toLowerCase();
    return (
      !q ||
      t.roomId?.roomNumber?.toLowerCase().includes(q) ||
      t.title?.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Engineering & Maintenance"
        subtitle="Log room defects, block critical rooms from reservations, and track repair resolution"
        actions={
          <Button className="bg-[#0F1E36] text-white hover:bg-[#193056]" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Log Ticket
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by room number or issue..."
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
            { value: 'reported', label: 'Reported' },
            { value: 'assigned', label: 'Assigned' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No maintenance tickets"
          description="All rooms are currently healthy. Log a ticket whenever an engineering issue arises."
          action={
            <Button onClick={() => setModalOpen(true)} className="bg-[#0F1E36] text-white">
              <Wrench className="h-4 w-4" />
              Report Issue
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ticket) => (
            <MaintenanceCard
              key={ticket._id}
              ticket={ticket}
              onTransition={handleTransition}
              updating={saving}
            />
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Report Maintenance Issue" maxWidth="max-w-md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Select
            label="Room"
            value={form.roomId}
            onChange={(e) => setForm((f) => ({ ...f, roomId: e.target.value }))}
            placeholder="Select a room"
            options={rooms.map((r) => ({ value: r._id, label: `Room ${r.roomNumber} (Floor ${r.floor})` }))}
            required
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="Category"
              value={form.issue}
              onChange={(e) => setForm((f) => ({ ...f, issue: e.target.value }))}
              placeholder=""
              options={[
                { value: 'plumbing', label: 'Plumbing' },
                { value: 'electrical', label: 'Electrical' },
                { value: 'ac', label: 'AC / HVAC' },
                { value: 'furniture', label: 'Furniture' },
                { value: 'appliance', label: 'Appliance' },
                { value: 'other', label: 'Other' },
              ]}
            />
            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
              placeholder=""
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'critical', label: 'Critical (Blocks Room)' },
              ]}
            />
          </div>
          <Input
            label="Summary Title"
            placeholder="e.g. AC compressor leak"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <Textarea
            label="Description"
            rows={3}
            placeholder="Describe the issue..."
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white">
              Submit Ticket
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
