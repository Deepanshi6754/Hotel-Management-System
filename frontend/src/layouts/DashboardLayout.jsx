import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { fetchCurrentHotel, fetchHotels } from '../redux/hotelSlice';
import { fetchNotifications, pushNotificationRealtime } from '../redux/notificationSlice';
import { upsertRoomRealtime } from '../redux/roomSlice';
import { upsertReservationRealtime } from '../redux/reservationSlice';
import { upsertHousekeepingRealtime } from '../redux/housekeepingSlice';
import { upsertMaintenanceRealtime } from '../redux/maintenanceSlice';
import { useSocket } from '../hooks/useSocket';

export default function DashboardLayout() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated && user?.hotelId) {
      dispatch(fetchCurrentHotel());
      dispatch(fetchHotels());
      dispatch(fetchNotifications({ limit: 20 }));
    }
  }, [dispatch, isAuthenticated, user?.hotelId]);

  useSocket({
    hotelId: user?.hotelId,
    userId: user?._id,
    autoConnect: Boolean(isAuthenticated && user?.hotelId),
    handlers: {
      'room:updated': (room) => dispatch(upsertRoomRealtime(room)),
      'reservation:created': (resDoc) => dispatch(upsertReservationRealtime(resDoc)),
      'reservation:updated': (resDoc) => dispatch(upsertReservationRealtime(resDoc)),
      'housekeeping:updated': (task) => dispatch(upsertHousekeepingRealtime(task)),
      'maintenance:updated': (ticket) => dispatch(upsertMaintenanceRealtime(ticket)),
      'notification:new': (notif) => dispatch(pushNotificationRealtime(notif)),
    },
  });

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}
