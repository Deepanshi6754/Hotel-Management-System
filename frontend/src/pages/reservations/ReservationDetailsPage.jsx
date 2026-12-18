import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Calendar, LogIn, XCircle } from 'lucide-react';
import { cancelReservation, fetchReservationById } from '../../redux/reservationSlice';
import { fetchRooms } from '../../redux/roomSlice';
import { stayService } from '../../services/reservationService';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import CheckInModal from '../../components/reservations/CheckInModal';
import { getPanelRoute } from '../../constants/routes';

export default function ReservationDetailsPage() {
  const { reservationId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { currentReservation: reservation, loading, error } = useSelector((state) => state.reservations);
  const { items: rooms } = useSelector((state) => state.rooms);
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [checkInOpen, setCheckInOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);

  useEffect(() => {
    dispatch(fetchReservationById(reservationId));
    dispatch(fetchRooms({ limit: 100 }));
  }, [dispatch, reservationId]);

  const handleCheckIn = async (payload) => {
    setCheckingIn(true);
    try {
      await stayService.checkIn(payload);
      toast.success('Guest checked in and invoice generated');
      setCheckInOpen(false);
      dispatch(fetchReservationById(reservationId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCancel = async () => {
    const res = await dispatch(cancelReservation({ id: reservationId, reason: 'Cancelled by staff' }));
    if (!res.error) {
      toast.success('Reservation cancelled');
      dispatch(fetchReservationById(reservationId));
    } else {
      toast.error(res.payload || 'Cancellation failed');
    }
    setCancelOpen(false);
  };

  if (loading && !reservation) return <LoadingSkeleton rows={5} />;
  if (error) return <ErrorState message={error} onRetry={() => dispatch(fetchReservationById(reservationId))} />;
  if (!reservation) return null;

  const canCheckIn = ['pending', 'confirmed'].includes(reservation.reservationStatus);
  const canCancel = ['pending', 'confirmed'].includes(reservation.reservationStatus);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link to={ROUTES.RESERVATIONS} className="inline-flex items-center gap-1 text-sm font-medium text-[#64748B] hover:text-[#0F1E36]">
          <ArrowLeft className="h-4 w-4" />
          Back to Reservations
        </Link>
      </div>

      <PageHeader
        title={`Reservation ${reservation.reservationNumber}`}
        subtitle={`${reservation.guestId?.firstName || ''} ${reservation.guestId?.lastName || ''} • ${reservation.roomTypeId?.name || 'Room'}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {canCheckIn && (
              <Button className="bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => setCheckInOpen(true)}>
                <LogIn className="h-4 w-4" />
                Check In Guest
              </Button>
            )}
            {reservation.reservationStatus === 'checked_in' && (
              <Button className="bg-[#0F1E36] text-white" onClick={() => navigate(ROUTES.CHECK_OUT)}>
                Go to Check-Out
              </Button>
            )}
            {canCancel && (
              <Button variant="outline" className="text-red-600" onClick={() => setCancelOpen(true)}>
                <XCircle className="h-4 w-4" />
                Cancel Booking
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#C89B3C]" />
              Stay Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Status</span>
              <Badge variant={reservation.reservationStatus === 'checked_in' ? 'success' : reservation.reservationStatus === 'cancelled' ? 'danger' : 'info'}>
                {String(reservation.reservationStatus || '').replace(/_/g, ' ')}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Check-In</span>
              <span className="font-medium">{new Date(reservation.checkInDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Check-Out</span>
              <span className="font-medium">{new Date(reservation.checkOutDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Nights</span>
              <span>{reservation.nights}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Assigned Room</span>
              <span className="font-semibold text-[#0F1E36]">
                {reservation.roomId?.roomNumber ? `Room ${reservation.roomId.roomNumber}` : 'Unassigned'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Guests</span>
              <span>{reservation.adults} Adults, {reservation.children} Children</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Source</span>
              <span className="capitalize">{String(reservation.bookingSource || 'direct').replace(/_/g, ' ')}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle>Guest Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-base font-bold text-[#0F1E36]">
              {reservation.guestId?.firstName} {reservation.guestId?.lastName}
            </p>
            <p className="text-[#64748B]">{reservation.guestId?.phone}</p>
            {reservation.guestId?.email && <p className="text-[#64748B]">{reservation.guestId.email}</p>}
            {reservation.guestId?._id && (
              <Link
                to={getPanelRoute(user?.role, `/guests/${reservation.guestId._id}`)}
                className="inline-block pt-2 text-xs font-semibold text-[#C89B3C] hover:underline"
              >
                Open Full Guest Profile →
              </Link>
            )}
            {reservation.specialRequests && (
              <div className="mt-3 rounded-xl bg-[#F8F6F1] p-3 text-xs text-[#1E293B]">
                <p className="font-semibold text-[#0F1E36]">Special Requests</p>
                <p className="mt-1">{reservation.specialRequests}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle>Rate & Folio Estimate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Nightly Rate</span>
              <span>{currency} {Number(reservation.rate || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Room Nights ({reservation.nights})</span>
              <span>{currency} {Number((reservation.rate || 0) * (reservation.nights || 1)).toFixed(2)}</span>
            </div>
            {Number(reservation.discount) > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>- {currency} {Number(reservation.discount).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#64748B]">Taxes</span>
              <span>{currency} {Number(reservation.taxes || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E5E2DA] pt-2 text-base font-bold text-[#0F1E36]">
              <span>Estimated Total</span>
              <span>{currency} {Number(reservation.totalAmount || 0).toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <CheckInModal
        isOpen={checkInOpen}
        onClose={() => setCheckInOpen(false)}
        reservation={reservation}
        rooms={rooms}
        onConfirm={handleCheckIn}
        loading={checkingIn}
      />

      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        title="Cancel Reservation"
        message={`Cancel reservation ${reservation.reservationNumber}? Any pre-assigned room will be released.`}
        confirmLabel="Cancel Reservation"
      />
    </div>
  );
}
