import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LayoutGrid, List, Plus } from 'lucide-react';
import { createRoom, fetchRooms, updateRoomStatus } from '../../redux/roomSlice';
import { fetchRoomTypes } from '../../redux/roomTypeSlice';
import { roomService } from '../../services/roomService';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import RoomGrid from '../../components/rooms/RoomGrid';
import RoomForm from '../../components/rooms/RoomForm';
import { getPanelRoute } from '../../constants/routes';

const ROOM_STATUS_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'occupied', label: 'Occupied' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'dirty', label: 'Dirty' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'out_of_service', label: 'Out of Service' },
];

export default function RoomsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useSelector((state) => state.auth);
  const { items: rooms, loading, saving } = useSelector((state) => state.rooms);
  const { items: roomTypes } = useSelector((state) => state.roomTypes);
  const { current: hotel } = useSelector((state) => state.hotel);

  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(() => searchParams.get('status') || '');
  const [hkFilter, setHkFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('available');
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchRooms({ limit: 100 }));
    dispatch(fetchRoomTypes({ status: 'active' }));
  }, [dispatch, hotel?._id]);

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const s = search.toLowerCase();
      const matchSearch =
        !s ||
        r.roomNumber?.toLowerCase().includes(s) ||
        r.floor?.toLowerCase().includes(s) ||
        r.roomTypeId?.name?.toLowerCase().includes(s);
      const matchStatus = !statusFilter || r.status === statusFilter;
      const matchHk = !hkFilter || r.housekeepingStatus === hkFilter;
      return matchSearch && matchStatus && matchHk;
    });
  }, [rooms, search, statusFilter, hkFilter]);

  const handleToggleSelect = (roomId) => {
    setSelectedIds((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    );
  };

  const handleBulkApply = async () => {
    if (!selectedIds.length) return;
    try {
      await roomService.bulkStatus({ roomIds: selectedIds, status: bulkStatus });
      toast.success(`Updated ${selectedIds.length} room(s) to ${bulkStatus}`);
      setSelectedIds([]);
      dispatch(fetchRooms({ limit: 100 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bulk update failed');
    }
  };

  const handleCreateRoom = async (payload) => {
    const res = await dispatch(createRoom(payload));
    if (!res.error) {
      toast.success(`Room ${payload.roomNumber} created`);
      setFormOpen(false);
    } else {
      toast.error(res.payload || 'Failed to create room');
    }
  };

  const handleQuickStatus = async (roomId, status) => {
    const res = await dispatch(updateRoomStatus({ id: roomId, payload: { status } }));
    if (!res.error) toast.success('Room status updated');
    else toast.error(res.payload || 'Update failed');
  };

  const columns = [
    {
      key: 'roomNumber',
      label: 'Room #',
      render: (r) => <span className="font-bold text-[#0F1E36]">{r.roomNumber}</span>,
    },
    {
      key: 'floor',
      label: 'Floor',
      render: (r) => <span>Floor {r.floor}</span>,
    },
    {
      key: 'roomTypeId',
      label: 'Category',
      render: (r) => <span>{r.roomTypeId?.name || '—'}</span>,
    },
    {
      key: 'status',
      label: 'Room Status',
      render: (r) => (
        <Badge variant={r.status === 'available' ? 'success' : r.status === 'occupied' ? 'info' : 'warning'} className="capitalize">
          {String(r.status || '').replace(/_/g, ' ')}
        </Badge>
      ),
    },
    {
      key: 'housekeepingStatus',
      label: 'Housekeeping',
      render: (r) => <span className="capitalize">{r.housekeepingStatus}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => navigate(getPanelRoute(user?.role, `/rooms/${r._id}`))}>
            Details
          </Button>
          {r.status !== 'available' && (
            <Button size="sm" variant="ghost" onClick={() => handleQuickStatus(r._id, 'available')}>
              Set Available
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rooms & Live Inventory Grid"
        subtitle="Real-time status tracking across floors, housekeeping states, and current guests"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-lg border border-[#E5E2DA] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  viewMode === 'grid' ? 'bg-[#0F1E36] text-white' : 'text-[#64748B]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Live Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  viewMode === 'table' ? 'bg-[#0F1E36] text-white' : 'text-[#64748B]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Table
              </button>
            </div>
            <Button
              className="bg-[#0F1E36] text-white hover:bg-[#193056]"
              onClick={() => setFormOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Add Room
            </Button>
          </div>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by room number, floor, or type..."
        onReset={() => {
          setSearch('');
          setStatusFilter('');
          setHkFilter('');
        }}
      >
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          placeholder="All Room Statuses"
          options={ROOM_STATUS_OPTIONS}
        />
        <Select
          value={hkFilter}
          onChange={(e) => setHkFilter(e.target.value)}
          placeholder="Housekeeping"
          options={[
            { value: 'clean', label: 'Clean' },
            { value: 'dirty', label: 'Dirty' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'inspected', label: 'Inspected' },
          ]}
        />
      </FilterBar>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C89B3C] bg-[#F8F6F1] px-4 py-3">
          <span className="text-sm font-semibold text-[#0F1E36]">
            {selectedIds.length} room(s) selected for bulk status update
          </span>
          <div className="flex items-center gap-2">
            <Select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              options={ROOM_STATUS_OPTIONS}
              placeholder=""
            />
            <Button size="sm" className="bg-[#0F1E36] text-white" onClick={handleBulkApply}>
              Apply Bulk Status
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>
              Clear
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : filteredRooms.length === 0 ? (
        <EmptyState
          title="No rooms match current filters"
          description="Add room numbers to your inventory or clear filters to view all rooms."
          action={
            <Button onClick={() => setFormOpen(true)} className="bg-[#0F1E36] text-white">
              <Plus className="h-4 w-4" />
              Add Room
            </Button>
          }
        />
      ) : viewMode === 'grid' ? (
        <RoomGrid
          rooms={filteredRooms}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onSelectRoom={(room) => navigate(getPanelRoute(user?.role, `/rooms/${room._id}`))}
        />
      ) : (
        <Table columns={columns} data={filteredRooms} keyField="_id" />
      )}

      <RoomForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        roomTypes={roomTypes}
        onSubmit={handleCreateRoom}
        saving={saving}
      />
    </div>
  );
}
