import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Archive, BedDouble, Edit, Plus, Power, Users } from 'lucide-react';
import {
  archiveRoomType,
  createRoomType,
  fetchRoomTypes,
  updateRoomType,
  updateRoomTypeStatus,
} from '../../redux/roomTypeSlice';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card, { CardContent } from '../../components/common/Card';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import RoomTypeForm from '../../components/rooms/RoomTypeForm';

export default function RoomTypesPage() {
  const dispatch = useDispatch();
  const { items, loading, saving } = useSelector((state) => state.roomTypes);
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchRoomTypes());
  }, [dispatch, hotel?._id]);

  const filtered = useMemo(() => {
    return items.filter((rt) => {
      const matchSearch =
        !search ||
        rt.name?.toLowerCase().includes(search.toLowerCase()) ||
        rt.description?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !statusFilter || rt.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [items, search, statusFilter]);

  const handleSave = async (payload) => {
    const action = editing
      ? dispatch(updateRoomType({ id: editing._id, payload }))
      : dispatch(createRoomType(payload));
    const res = await action;
    if (!res.error) {
      toast.success(editing ? 'Room category updated' : 'Room category created');
      setFormOpen(false);
      setEditing(null);
    } else {
      toast.error(res.payload || 'Operation failed');
    }
  };

  const handleToggleStatus = async (rt) => {
    const next = rt.status === 'active' ? 'inactive' : 'active';
    const res = await dispatch(updateRoomTypeStatus({ id: rt._id, status: next }));
    if (!res.error) toast.success(`Category marked ${next}`);
    else toast.error(res.payload || 'Status update failed');
  };

  const handleArchive = async () => {
    if (!archiveTarget) return;
    const res = await dispatch(archiveRoomType(archiveTarget._id));
    if (!res.error) toast.success('Room category archived');
    else toast.error(res.payload || 'Archive failed');
    setArchiveTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Room Types & Rate Plans"
        subtitle="Define room tiers, nightly base rates, occupancy limits, and in-room amenities"
        actions={
          <Button
            className="bg-[#0F1E36] text-white hover:bg-[#193056]"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Room Type
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search room categories..."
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
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
        />
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No room types defined"
          description="Create categories such as Standard Queen, Deluxe King, or Executive Suite before adding room numbers."
          action={
            <Button onClick={() => setFormOpen(true)} className="bg-[#0F1E36] text-white">
              <Plus className="h-4 w-4" />
              Create First Room Type
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((rt) => (
            <Card key={rt._id} className="flex flex-col justify-between border-[#E5E2DA]">
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#0F1E36]">{rt.name}</h3>
                    <p className="mt-0.5 text-xs capitalize text-[#64748B]">
                      {rt.bedCount || 1}x {rt.bedType} bed {rt.roomSize ? `• ${rt.roomSize} sq.ft` : ''}
                    </p>
                  </div>
                  <Badge variant={rt.status === 'active' ? 'success' : 'warning'} className="capitalize">
                    {rt.status}
                  </Badge>
                </div>

                {rt.description && <p className="text-sm text-[#64748B]">{rt.description}</p>}

                <div className="flex items-center justify-between rounded-xl bg-[#F8F6F1] px-3.5 py-2.5">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#64748B]">Base Rate</p>
                    <p className="text-lg font-bold text-[#0F1E36]">
                      {currency} {Number(rt.basePrice || 0).toFixed(2)}
                      <span className="text-xs font-normal text-[#64748B]"> / night</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#1E293B]">
                    <Users className="h-4 w-4 text-[#C89B3C]" />
                    {rt.maxAdults}A / {rt.maxChildren}C
                  </div>
                </div>

                {rt.amenities?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {rt.amenities.slice(0, 6).map((a) => (
                      <span key={a} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-[#1E293B]">
                        {a}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1EFEA] pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditing(rt);
                      setFormOpen(true);
                    }}
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="ghost" onClick={() => handleToggleStatus(rt)}>
                      <Power className="h-3.5 w-3.5" />
                      {rt.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-600"
                      aria-label={`Archive ${rt.name}`}
                      onClick={() => setArchiveTarget(rt)}
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <RoomTypeForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        initialData={editing}
        onSubmit={handleSave}
        saving={saving}
      />

      <ConfirmDialog
        isOpen={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        title="Archive Room Category"
        message={`Archive "${archiveTarget?.name}"? Existing rooms retain reference, but new rooms cannot select an archived category.`}
        confirmLabel="Archive"
      />
    </div>
  );
}
