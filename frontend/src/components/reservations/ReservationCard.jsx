import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CalendarDays, BedDouble } from 'lucide-react';
import Badge from '../common/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { getPanelRoute } from '../../constants/routes';

const RES_BADGE = {
  pending: 'warning',
  confirmed: 'info',
  checked_in: 'success',
  checked_out: 'neutral',
  cancelled: 'danger',
  no_show: 'danger',
};

export default function ReservationCard({ reservation, currency = 'USD' }) {
  const { user } = useSelector((state) => state.auth);
  const guestName = reservation.guestId
    ? `${reservation.guestId.firstName} ${reservation.guestId.lastName}`
    : 'Guest';

  return (
    <Link
      to={getPanelRoute(user?.role, `/reservations/${reservation._id}`)}
      className="block rounded-2xl border border-[#E5E2DA] bg-white p-5 shadow-xs transition hover:border-[#C89B3C]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-xs font-semibold text-[#C89B3C]">{reservation.reservationNumber}</p>
          <h3 className="mt-0.5 text-base font-bold text-[#0F1E36]">{guestName}</h3>
        </div>
        <Badge variant={RES_BADGE[reservation.reservationStatus] || 'neutral'} className="capitalize">
          {reservation.reservationStatus?.replace('_', ' ')}
        </Badge>
      </div>

      <div className="mt-3 space-y-1 text-xs text-[#64748B]">
        <p className="flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-[#C89B3C]" />
          {new Date(reservation.checkInDate).toLocaleDateString()} → {new Date(reservation.checkOutDate).toLocaleDateString()} ({reservation.nights}n)
        </p>
        <p className="flex items-center gap-1.5">
          <BedDouble className="h-3.5 w-3.5 text-[#C89B3C]" />
          {reservation.roomTypeId?.name || 'Room Type'} {reservation.roomId?.roomNumber ? `• Room ${reservation.roomId.roomNumber}` : '• Unassigned'}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#E5E2DA] pt-3 text-xs">
        <span className="font-bold text-[#0F1E36]">{formatCurrency(reservation.totalAmount, currency)}</span>
        <Badge variant={reservation.paymentStatus === 'paid' ? 'success' : 'warning'} className="capitalize">
          {reservation.paymentStatus}
        </Badge>
      </div>
    </Link>
  );
}
