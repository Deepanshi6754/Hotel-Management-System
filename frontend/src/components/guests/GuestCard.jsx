import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Mail, Phone, MapPin } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { getPanelRoute } from '../../constants/routes';
import Badge from '../common/Badge';

export default function GuestCard({ guest, currency = 'USD' }) {
  const { user } = useSelector((state) => state.auth);
  return (
    <Link
      to={getPanelRoute(user?.role, `/guests/${guest._id}`)}
      className="block rounded-2xl border border-[#E5E2DA] bg-white p-5 shadow-xs transition hover:border-[#C89B3C]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#0F1E36]">
            {guest.firstName} {guest.lastName}
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">{guest.nationality || 'Guest Profile'}</p>
        </div>
        <Badge variant={guest.outstandingBalance > 0 ? 'warning' : 'success'}>
          {guest.totalStays || 0} stays
        </Badge>
      </div>

      <div className="mt-3 space-y-1 text-xs text-[#64748B]">
        <p className="flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 text-[#C89B3C]" />
          {guest.phone}
        </p>
        {guest.email && (
          <p className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-[#C89B3C]" />
            {guest.email}
          </p>
        )}
        {(guest.city || guest.country) && (
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#C89B3C]" />
            {[guest.city, guest.country].filter(Boolean).join(', ')}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#E5E2DA] pt-3 text-xs">
        <span className="text-[#64748B]">
          Spent: <strong className="text-[#0F1E36]">{formatCurrency(guest.totalSpent, currency)}</strong>
        </span>
        {guest.outstandingBalance > 0 && (
          <span className="font-semibold text-amber-700">
            Due: {formatCurrency(guest.outstandingBalance, currency)}
          </span>
        )}
      </div>
    </Link>
  );
}
