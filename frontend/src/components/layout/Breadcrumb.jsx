import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ChevronRight } from 'lucide-react';
import { getPanelDashboardRoute } from '../../constants/routes';

export default function Breadcrumb() {
  const { pathname } = useLocation();
  const { user } = useSelector((state) => state.auth);
  const segments = pathname.split('/').filter(Boolean);

  if (
    segments.length === 0 ||
    pathname === '/dashboard' ||
    pathname === '/admin/dashboard' ||
    pathname === '/staff/dashboard'
  ) {
    return null;
  }

  const dashboardRoute = getPanelDashboardRoute(user?.role);
  const displaySegments = ['admin', 'staff'].includes(segments[0]) ? segments.slice(1) : segments;
  const prefix = ['admin', 'staff'].includes(segments[0]) ? `/${segments[0]}` : '';

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#64748B]">
      <Link to={dashboardRoute} className="transition hover:text-[#C89B3C]">
        Dashboard
      </Link>
      {displaySegments.map((seg, idx) => {
        const href = `${prefix}/${displaySegments.slice(0, idx + 1).join('/')}`;
        const isLast = idx === displaySegments.length - 1;
        const label = seg.length === 24 && /^[a-f0-9]+$/i.test(seg) ? 'Details' : seg.replace(/-/g, ' ');
        return (
          <span key={href} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            {isLast ? (
              <span aria-current="page" className="capitalize font-semibold text-[#0F1E36]">
                {label}
              </span>
            ) : (
              <Link to={href} className="capitalize transition hover:text-[#C89B3C]">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
