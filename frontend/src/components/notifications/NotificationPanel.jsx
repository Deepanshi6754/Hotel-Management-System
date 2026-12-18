import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Bell, CheckCheck } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import { getPanelRoute } from '../../constants/routes';

const TYPE_SUFFIXES = {
  reservation: '/reservations',
  checkin: '/reservations',
  checkout: '/reservations',
  housekeeping: '/housekeeping',
  maintenance: '/maintenance',
  payment: '/payments',
  invoice: '/invoices',
};

export default function NotificationPanel({
  notifications = [],
  onMarkRead,
  onMarkAllRead,
}) {
  const { user } = useSelector((state) => state.auth);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#64748B]">
          {notifications.filter((n) => !n.isRead).length} unread alerts
        </p>
        {notifications.some((n) => !n.isRead) && (
          <Button size="sm" variant="outline" onClick={onMarkAllRead}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="Operational alerts from reservations, front desk, housekeeping, and billing will appear here."
        />
      ) : (
        <div className="divide-y divide-[#E5E2DA] rounded-2xl border border-[#E5E2DA] bg-white">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`flex items-start justify-between gap-4 p-4 transition ${
                n.isRead ? 'bg-white' : 'bg-[#F8F6F1]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-[#0F1E36]/5 p-2 text-[#0F1E36]">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-[#0F1E36]">{n.title}</h4>
                    <Badge variant={n.isRead ? 'neutral' : 'primary'} className="capitalize">
                      {n.type}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-[#64748B]">{n.message}</p>
                  <div className="mt-1.5 flex items-center gap-3">
                    <p className="text-[11px] text-slate-400">
                      {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                    </p>
                    {TYPE_SUFFIXES[n.type] && (
                      <Link
                        to={getPanelRoute(user?.role, TYPE_SUFFIXES[n.type])}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F1E36] hover:text-[#C89B3C]"
                      >
                        Open
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
              {!n.isRead && (
                <Button size="sm" variant="ghost" onClick={() => onMarkRead?.(n._id)}>
                  Mark Read
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
