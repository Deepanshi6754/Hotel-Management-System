import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, UserPlus } from 'lucide-react';
import { createGuest, fetchGuests } from '../../redux/guestSlice';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import Pagination from '../../components/common/Pagination';
import GuestCard from '../../components/guests/GuestCard';
import GuestForm from '../../components/guests/GuestForm';
import { getPanelRoute } from '../../constants/routes';

export default function GuestsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { items: guests, pagination: meta, loading, saving } = useSelector((state) => state.guests);
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchGuests({ page, limit: 12, search: search || undefined, sort }));
  }, [dispatch, page, search, sort, hotel?._id]);

  const handleCreate = async (payload) => {
    const res = await dispatch(createGuest(payload));
    if (!res.error) {
      toast.success('Guest profile added');
      setFormOpen(false);
    } else {
      toast.error(res.payload || 'Failed to add guest');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guest Directory & CRM"
        subtitle="Maintain guest profiles, ID verification records, lifetime spend, and stay history"
        actions={
          <Button
            className="bg-[#0F1E36] text-white hover:bg-[#193056]"
            onClick={() => setFormOpen(true)}
          >
            <UserPlus className="h-4 w-4" />
            Add Guest
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setPage(1);
          setSearch(v);
        }}
        searchPlaceholder="Search by guest name, phone, email, or ID number..."
        onReset={() => {
          setSearch('');
          setSort('-createdAt');
          setPage(1);
        }}
      >
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          placeholder=""
          options={[
            { value: '-createdAt', label: 'Newest First' },
            { value: 'lastName', label: 'Last Name (A-Z)' },
            { value: '-totalStays', label: 'Most Stays' },
            { value: '-totalSpent', label: 'Highest Spend' },
          ]}
        />
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : guests.length === 0 ? (
        <EmptyState
          title="No guests found"
          description="Register walk-in or advance reservation guests to track preferences and stay folios."
          action={
            <Button onClick={() => setFormOpen(true)} className="bg-[#0F1E36] text-white">
              <Plus className="h-4 w-4" />
              Create Guest Profile
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guests.map((guest) => (
              <div key={guest._id} onClick={() => navigate(getPanelRoute(user?.role, `/guests/${guest._id}`))} className="cursor-pointer">
                <GuestCard guest={guest} currency={currency} />
              </div>
            ))}
          </div>
          <Pagination
            page={meta?.page || page}
            totalPages={meta?.totalPages || 1}
            onPageChange={setPage}
          />
        </>
      )}

      <GuestForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
        saving={saving}
      />
    </div>
  );
}
