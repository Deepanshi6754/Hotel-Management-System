import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Bell, CheckCheck } from 'lucide-react';
import {
  fetchCustomerNotifications,
  markAllCustomerNotificationsRead,
  markCustomerNotificationRead,
} from '../../redux/customerSlice';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function CustomerNotificationsPage() {
  const dispatch = useDispatch();
  const { notifications, unreadCount, loading } = useSelector((state) => state.customer);

  useEffect(() => {
    dispatch(fetchCustomerNotifications({ limit: 50 }));
  }, [dispatch]);

  const handleMarkAll = async () => {
    await dispatch(markAllCustomerNotificationsRead());
    toast.success('All notifications marked read');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Notifications"
        subtitle="Booking confirmations, stay updates, service alerts, and payment receipts"
        actions={
          unreadCount > 0 && (
            <Button size="sm" variant="outline" onClick={handleMarkAll}>
              <CheckCheck className="h-4 w-4" />
              Mark All Read ({unreadCount})
            </Button>
          )
        }
      />

      {loading && notifications.length === 0 ? (
        <LoadingSkeleton rows={4} />
      ) : notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You will receive real-time alerts here for your bookings, stays, and payments."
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
                  <p className="mt-1 text-[11px] text-slate-400">
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                  </p>
                </div>
              </div>
              {!n.isRead && (
                <Button size="sm" variant="ghost" onClick={() => dispatch(markCustomerNotificationRead(n._id))}>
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
