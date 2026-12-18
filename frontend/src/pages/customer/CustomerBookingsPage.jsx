import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarCheck, XCircle } from 'lucide-react';
import { fetchCustomerBookings } from '../../redux/customerSlice';
import { customerService } from '../../services/customerService';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardContent } from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { ROUTES } from '../../constants/routes';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function CustomerBookingsPage() {
  const dispatch = useDispatch();
  const { bookings, bookingsPagination, loading } = useSelector((state) => state.customer);

  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchCustomerBookings({ filter: filter === 'all' ? undefined : filter, page, limit: 10 }));
  }, [dispatch, filter, page]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await customerService.cancelBooking(cancelTarget._id, 'Cancelled by guest');
      toast.success('Reservation cancelled');
      dispatch(fetchCustomerBookings({ filter: filter === 'all' ? undefined : filter, page, limit: 10 }));
    } catch (err) {
      toast.error(err.message || 'Unable to cancel booking');
    }
    setCancelTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Guest Reservations"
        title="My Bookings"
        subtitle="Track upcoming stays, active check-ins, and past reservations"
        actions={
          <Link to={ROUTES.CUSTOMER_ROOMS}>
            <Button variant="primary">
              <CalendarCheck className="h-4 w-4" />
              New Booking
            </Button>
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => {
              setPage(1);
              setFilter(f.key);
            }}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === f.key ? 'bg-[#0F1E36] text-white' : 'border border-[#E5E2DA] bg-white text-[#64748B] hover:text-[#0F1E36]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && bookings.length === 0 ? (
        <LoadingSkeleton rows={4} />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No reservations in this view"
          description="Browse available hotel rooms to plan your next stay."
          action={
            <Link to={ROUTES.CUSTOMER_ROOMS}>
              <Button variant="primary">Browse Rooms</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {bookings.map((b) => {
              const currency = b.hotelId?.currency || 'USD';
              const canCancel = ['pending', 'confirmed'].includes(b.reservationStatus);
              return (
                <Card key={b._id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-semibold text-[#0F1E36]">{b.reservationNumber}</span>
                        <StatusBadge status={b.reservationStatus} />
                        <StatusBadge status={b.paymentStatus} />
                      </div>
                      <p className="mt-1 text-sm font-medium text-[#1E293B]">
                        {b.hotelId?.hotelName} — {b.roomTypeId?.name}
                        {b.roomId?.roomNumber ? ` (Room ${b.roomId.roomNumber})` : ''}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B] tabular-nums">
                        {new Date(b.checkInDate).toLocaleDateString()} → {new Date(b.checkOutDate).toLocaleDateString()} ({b.nights} nights • {b.adults}A / {b.children}C)
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-2 font-display text-base font-semibold text-[#0F1E36] tabular-nums">
                        {currency} {Number(b.totalAmount || 0).toFixed(2)}
                      </span>
                      <Link to={`/customer/bookings/${b._id}`}>
                        <Button size="sm" variant="outline">View Details</Button>
                      </Link>
                      {canCancel && (
                        <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setCancelTarget(b)}>
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Pagination
            page={bookingsPagination?.page || page}
            totalPages={bookingsPagination?.totalPages || 1}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancel Booking"
        message={`Are you sure you want to cancel reservation ${cancelTarget?.reservationNumber}?`}
        confirmLabel="Cancel Booking"
      />
    </div>
  );
}
