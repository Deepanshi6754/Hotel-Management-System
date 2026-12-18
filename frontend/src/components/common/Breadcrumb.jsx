import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { ROUTES, getPanelDashboardRoute } from '../../constants/routes';
import { useSelector } from 'react-redux';

const LABELS = {
  admin: 'Admin',
  staff: 'Operations',
  customer: 'Guest Portal',
  dashboard: 'Dashboard',
  hotel: 'Property',
  hotels: 'Properties',
  settings: 'Settings',
  'room-types': 'Room Types',
  rooms: 'Rooms',
  guests: 'Guests',
  reservations: 'Reservations',
  calendar: 'Calendar',
  'check-in': 'Check-In',
  'check-out': 'Check-Out',
  housekeeping: 'Housekeeping',
  maintenance: 'Maintenance',
  invoices: 'Invoices',
  payments: 'Payments',
  services: 'Services',
  reports: 'Reports',
  notifications: 'Notifications',
  staff_dir: 'Staff',
  roles: 'Roles',
  permissions: 'Permissions',
  'audit-logs': 'Audit Logs',
  bookings: 'My Bookings',
  stay: 'Current Stay',
  profile: 'Profile',
  'change-password': 'Security',
};

export default function Breadcrumb() {
  const { pathname } = useLocation();
  const { user } = useSelector((state) => state.auth);
  const parts = pathname.split('/').filter(Boolean);
  const homePath = user ? getPanelDashboardRoute(user.role) : ROUTES.LOGIN;

  return (
    <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-xs text-[#64748B] sm:flex">
      <Link to={homePath} className="font-medium text-[#0F1E36] transition-colors hover:text-[#A47C25]">
        HotelEase
      </Link>
      {parts.map((part, idx) => {
        const to = `/${parts.slice(0, idx + 1).join('/')}`;
        const label = LABELS[part] || (part.length > 16 ? 'Details' : part.replace(/-/g, ' '));
        const isLast = idx === parts.length - 1;
        return (
          <span key={to} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-[#C7BEA9]" />
            {isLast ? (
              <span className="font-semibold text-[#0F1E36] capitalize">{label}</span>
            ) : (
              <Link to={to} className="capitalize transition-colors hover:text-[#0F1E36]">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
