import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, Plus } from 'lucide-react';
import { createReservation, fetchReservations } from '../../redux/reservationSlice';
import { fetchGuests } from '../../redux/guestSlice';
import { fetchRoomTypes } from '../../redux/roomTypeSlice';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import Pagination from '../../components/common/Pagination';
import ReservationCard from '../../components/reservations/ReservationCard';
import ReservationForm from '../../components/reservations/ReservationForm';
import { getPanelRoute, ROUTES } from '../../constants/routes';

export default function ReservationsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const { items: reservations, pagination: meta, loading, saving } = useSelector((state) => state.reservations);
  const { items: guests } = useSelector((state) => state.guests);
  const { items: roomTypes } = useSelector((state) => state.roomTypes);
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchReservations({ page, limit: 12, search: search || undefined, status: statusFilter || undefined }));
  }, [dispatch, page, search, statusFilter, hotel?._id]);

  useEffect(() => {
    dispatch(fetchGuests({ limit: 100 }));
    dispatch(fetchRoomTypes({ status: 'active' }));
  }, [dispatch, hotel?._id]);

  const handleCreate = async (payload) => {
    const res = await dispatch(createReservation(payload));
    if (!res.error) {
      toast.success('Reservation confirmed');
      setFormOpen(false);
    } else {
      toast.error(res.payload || 'Reservation failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reservations & Bookings"
        subtitle="Real-time availability, rate calculation, room assignment, and booking lifecycle"
        actions={
          <div className="flex gap-2">
            <Link to={user?.role && ['super_admin', 'hotel_owner', 'general_manager'].includes(user.role) ? ROUTES.ADMIN_RESERVATIONS_CALENDAR : ROUTES.STAFF_CALENDAR}>
              <Button variant="outline">
                <CalendarDays className="h-4 w-4" />
                Calendar View
              </Button>
            </Link>
            <Button
              className="bg-[#0F1E36] text-white hover:bg-[#193056]"
              onClick={() => setFormOpen(true)}
            >
              <Plus className="h-4 w-4" />
              New Reservation
            </Button>
          </div>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setPage(1);
          setSearch(v);
        }}
        searchPlaceholder="Search by reservation code..."
        onReset={() => {
          setSearch('');
          setStatusFilter('');
          setPage(1);
        }}
      >
        <Select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          placeholder="All Statuses"
          options={[
            { value: 'pending', label: 'Pending' },
            { value: 'confirmed', label: 'Confirmed' },
            { value: 'checked_in', label: 'Checked In' },
            { value: 'checked_out', label: 'Checked Out' },
            { value: 'cancelled', label: 'Cancelled' },
          ]}
        />
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : reservations.length === 0 ? (
        <EmptyState
          title="No reservations found"
          description="Create a reservation to lock room availability and prepare front-desk check-in."
          action={
            <Button onClick={() => setFormOpen(true)} className="bg-[#0F1E36] text-white">
              <Plus className="h-4 w-4" />
              Create Reservation
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reservations.map((resItem) => (
              <div key={resItem._id} onClick={() => navigate(getPanelRoute(user?.role, `/reservations/${resItem._id}`))} className="cursor-pointer">
                <ReservationCard reservation={resItem} currency={currency} />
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

      <ReservationForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        guests={guests}
        roomTypes={roomTypes}
        onSubmit={handleCreate}
        saving={saving}
      />
    </div>
  );
}
