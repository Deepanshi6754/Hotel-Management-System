import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Plus, Sparkles } from 'lucide-react';
import {
  createHousekeepingTask,
  fetchHousekeepingTasks,
  updateHousekeepingTask,
} from '../../redux/housekeepingSlice';
import { fetchRooms } from '../../redux/roomSlice';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Textarea from '../../components/common/Textarea';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import HousekeepingTaskCard from '../../components/operations/HousekeepingTaskCard';

export default function HousekeepingPage() {
  const dispatch = useDispatch();
  const { items: tasks, loading, saving } = useSelector((state) => state.housekeeping);
  const { items: rooms } = useSelector((state) => state.rooms);
  const { current: hotel } = useSelector((state) => state.hotel);

  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    roomId: '',
    taskType: 'daily_cleaning',
    priority: 'medium',
    notes: '',
  });

  useEffect(() => {
    dispatch(fetchHousekeepingTasks({ status: statusFilter || undefined, limit: 100 }));
    dispatch(fetchRooms({ limit: 100 }));
  }, [dispatch, statusFilter, hotel?._id]);

  const handleTransition = async (id, status) => {
    const res = await dispatch(updateHousekeepingTask({ id, payload: { status } }));
    if (!res.error) {
      toast.success(`Task marked ${status.replace(/_/g, ' ')}`);
      dispatch(fetchRooms({ limit: 100 }));
    } else {
      toast.error(res.payload || 'Update failed');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await dispatch(createHousekeepingTask(form));
    if (!res.error) {
      toast.success('Housekeeping task assigned');
      setModalOpen(false);
      setForm({ roomId: '', taskType: 'daily_cleaning', priority: 'medium', notes: '' });
    } else {
      toast.error(res.payload || 'Failed to create task');
    }
  };

  const filtered = tasks.filter((t) => {
    const q = search.toLowerCase();
    return !q || t.roomId?.roomNumber?.toLowerCase().includes(q) || t.notes?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Housekeeping & Room Turnover"
        subtitle="Manage daily cleaning, checkout turnovers, deep cleans, and room inspections"
        actions={
          <Button className="bg-[#0F1E36] text-white hover:bg-[#193056]" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            New Cleaning Task
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by room number or notes..."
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
            { value: 'pending', label: 'Pending' },
            { value: 'assigned', label: 'Assigned' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'completed', label: 'Completed' },
            { value: 'inspected', label: 'Inspected' },
          ]}
        />
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No housekeeping tasks"
          description="Tasks created manually or automatically on guest check-out will appear here."
          action={
            <Button onClick={() => setModalOpen(true)} className="bg-[#0F1E36] text-white">
              <Sparkles className="h-4 w-4" />
              Create Task
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((task) => (
            <HousekeepingTaskCard
              key={task._id}
              task={task}
              onTransition={handleTransition}
              updating={saving}
            />
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Assign Housekeeping Task" maxWidth="max-w-md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Select
            label="Room"
            value={form.roomId}
            onChange={(e) => setForm((f) => ({ ...f, roomId: e.target.value }))}
            placeholder="Select a room"
            options={rooms.map((r) => ({ value: r._id, label: `Room ${r.roomNumber} (Floor ${r.floor})` }))}
            required
          />
          <Select
            label="Task Type"
            value={form.taskType}
            onChange={(e) => setForm((f) => ({ ...f, taskType: e.target.value }))}
            placeholder=""
            options={[
              { value: 'daily_cleaning', label: 'Daily Cleaning' },
              { value: 'checkout_cleaning', label: 'Check-Out Turnover' },
              { value: 'deep_clean', label: 'Deep Clean' },
              { value: 'inspection', label: 'Supervisor Inspection' },
              { value: 'turndown', label: 'Evening Turndown' },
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
              { value: 'urgent', label: 'Urgent' },
            ]}
          />
          <Textarea
            label="Instructions"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white">
              Assign Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
