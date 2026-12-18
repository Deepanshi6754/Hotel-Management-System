import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogIn, RefreshCw } from 'lucide-react';
import { fetchReservations } from '../../redux/reservationSlice';
import { fetchRooms } from '../../redux/roomSlice';
import { stayService } from '../../services/reservationService';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import CheckInModal from '../../components/reservations/CheckInModal';
import { getPanelRoute } from '../../constants/routes';

export default function CheckInPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: reservations, loading } = useSelector((state) => state.reservations);
  const { items: rooms } = useSelector((state) => state.rooms);
  const { current: hotel } = useSelector((state) => state.hotel);

  const [search, setSearch] = useState('');
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    dispatch(fetchReservations({ limit: 50, status: 'confirmed' }));
    dispatch(fetchRooms({ limit: 100 }));
  };

  useEffect(() => {
    loadData();
  }, [dispatch, hotel?._id]);

  const eligible = reservations.filter((r) => {
    const s = search.toLowerCase();
    const name = `${r.guestId?.firstName || ''} ${r.guestId?.lastName || ''}`.toLowerCase();
    return (
      ['pending', 'confirmed'].includes(r.reservationStatus) &&
      (!s || r.reservationNumber?.toLowerCase().includes(s) || name.includes(s))
    );
  });

  const handleConfirmCheckIn = async (payload) => {
    setSubmitting(true);
    try {
      await stayService.checkIn(payload);
      toast.success('Guest checked in successfully. Folio invoice created.');
      setSelectedReservation(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'reservationNumber',
      label: 'Booking #',
      render: (r) => (
        <Link to={getPanelRoute(user?.role, `/reservations/${r._id}`)} className="font-bold text-[#0F1E36] hover:text-[#C89B3C]">
          {r.reservationNumber}
        </Link>
      ),
    },
    {
      key: 'guest',
      label: 'Guest',
      render: (r) => (
        <div>
          <p className="font-medium text-[#0F1E36]">{r.guestId?.firstName} {r.guestId?.lastName}</p>
          <p className="text-xs text-[#64748B]">{r.guestId?.phone}</p>
        </div>
      ),
    },
    {
      key: 'roomType',
      label: 'Room Type',
      render: (r) => r.roomTypeId?.name || '—',
    },
    {
      key: 'roomId',
      label: 'Assigned Room',
      render: (r) =>
        r.roomId?.roomNumber ? (
          <Badge variant="info">Room {r.roomId.roomNumber}</Badge>
        ) : (
          <span className="text-xs text-[#64748B]">Assign at desk</span>
        ),
    },
    {
      key: 'dates',
      label: 'Stay Dates',
      render: (r) => `${new Date(r.checkInDate).toLocaleDateString()} → ${new Date(r.checkOutDate).toLocaleDateString()}`,
    },
    {
      key: 'action',
      label: 'Front Desk',
      render: (r) => (
        <Button
          size="sm"
          className="bg-emerald-600 text-white hover:bg-emerald-700"
          onClick={() => setSelectedReservation(r)}
        >
          <LogIn className="h-3.5 w-3.5" />
          Check In
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Front-Desk Check-In Queue"
        subtitle="Verify guest ID, assign clean rooms, and activate in-house stays"
        actions={
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="h-4 w-4" />
            Refresh Queue
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by guest name or booking number..."
        onReset={() => setSearch('')}
      />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : eligible.length === 0 ? (
        <EmptyState
          title="No pending check-ins"
          description="Confirmed reservations awaiting arrival will appear here."
        />
      ) : (
        <Table columns={columns} data={eligible} keyField="_id" />
      )}

      <CheckInModal
        isOpen={Boolean(selectedReservation)}
        onClose={() => setSelectedReservation(null)}
        reservation={selectedReservation}
        rooms={rooms}
        onConfirm={handleConfirmCheckIn}
        loading={submitting}
      />
    </div>
  );
}
