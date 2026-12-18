import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useSelector } from 'react-redux';
import { getPanelRoute } from '../../constants/routes';

export default function NotificationBell() {
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);

  return (
    <Link
      to={getPanelRoute(user?.role, '/notifications')}
      className="relative rounded-lg p-2 text-[#1E293B] hover:bg-[#F8F6F1]"
      aria-label="Notifications"
    >
      <Bell className="h-5 w-5" />
      {unreadCount > 0 && (
        <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C89B3C] px-1 text-[10px] font-bold text-[#0F1E36]">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </Link>
  );
}
