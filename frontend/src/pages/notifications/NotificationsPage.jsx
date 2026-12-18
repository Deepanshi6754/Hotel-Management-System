import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../redux/notificationSlice';
import PageHeader from '../../components/layout/PageHeader';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import NotificationPanel from '../../components/notifications/NotificationPanel';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.notifications);
  const { current: hotel } = useSelector((state) => state.hotel);

  useEffect(() => {
    dispatch(fetchNotifications({ limit: 50 }));
  }, [dispatch, hotel?._id]);

  const handleMarkRead = async (id) => {
    await dispatch(markNotificationRead(id));
  };

  const handleMarkAllRead = async () => {
    await dispatch(markAllNotificationsRead());
    toast.success('All notifications marked read');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications & Activity Center"
        subtitle="Real-time alerts for arrivals, departures, housekeeping completions, maintenance, and payments"
      />

      {loading && items.length === 0 ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <NotificationPanel
          notifications={items}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
        />
      )}
    </div>
  );
}
