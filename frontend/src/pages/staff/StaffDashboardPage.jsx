import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Activity,
  BedDouble,
  Bell,
  CalendarCheck,
  ConciergeBell,
  DoorOpen,
  FileText,
  LogIn,
  LogOut,
  Radio,
  RefreshCw,
  Sparkles,
  UserPlus,
  Wrench,
} from 'lucide-react';
import { fetchDashboardData } from '../../redux/dashboardSlice';
import { fetchRooms } from '../../redux/roomSlice';
import { fetchHousekeepingTasks } from '../../redux/housekeepingSlice';
import { fetchMaintenanceRequests } from '../../redux/maintenanceSlice';
import { billingService } from '../../services/operationsService';
import PageHeader from '../../components/layout/PageHeader';
import StatCard from '../../components/dashboard/StatCard';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import { ROUTES } from '../../constants/routes';
import { ROLE_LABELS } from '../../constants/roles';

export default function StaffDashboardPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { current: hotel } = useSelector((state) => state.hotel);
  const { data, loading, error } = useSelector((state) => state.dashboard);
  const { items: rooms } = useSelector((state) => state.rooms);
  const { items: hkTasks } = useSelector((state) => state.housekeeping);
  const { items: maintTickets } = useSelector((state) => state.maintenance);
  const { items: notifications } = useSelector((state) => state.notifications);

  const [serviceRequests, setServiceRequests] = useState([]);

  const currency = hotel?.currency || 'USD';
  const permissions = user?.permissions || [];
  const can = (perm) => user?.role === 'super_admin' || permissions.includes(perm);

  const refreshAll = async () => {
    dispatch(fetchDashboardData());
    if (can('room.view')) dispatch(fetchRooms({ limit: 24 }));
    if (can('housekeeping.view')) dispatch(fetchHousekeepingTasks({ limit: 50 }));
    if (can('maintenance.view')) dispatch(fetchMaintenanceRequests({ limit: 50 }));
    if (can('payment.view')) {
      try {
        const res = await billingService.listServiceRequests({ limit: 8 });
        setServiceRequests(res.data?.data || []);
      } catch {
        setServiceRequests([]);
      }
    }
  };

  useEffect(() => {
    refreshAll();
  }, [dispatch, hotel?._id]);

  const kpis = data?.kpis || {};
  const todaysArrivals = data?.todaysArrivals || [];
  const todaysDepartures = data?.todaysDepartures || [];

  const pendingCheckIns = useMemo(
    () => todaysArrivals.filter((r) => ['pending', 'confirmed'].includes(r.reservationStatus)),
    [todaysArrivals]
  );
  const pendingCheckOuts = useMemo(
    () => todaysDepartures.filter((r) => r.reservationStatus === 'checked_in'),
    [todaysDepartures]
  );

  const hkSnapshot = useMemo(() => {
    const activeTasks = hkTasks.filter((t) => ['pending', 'assigned', 'in_progress'].includes(t.status));
    const dirtyRooms = rooms.filter((r) => ['dirty', 'cleaning'].includes(r.housekeepingStatus) || r.status === 'dirty').length;
    return { activeCount: activeTasks.length, dirtyRooms, tasks: activeTasks.slice(0, 5) };
  }, [hkTasks, rooms]);

  const maintSnapshot = useMemo(() => {
    const active = maintTickets.filter((t) => ['reported', 'assigned', 'in_progress'].includes(t.status));
    const critical = active.filter((t) => t.priority === 'critical').length;
    return { activeCount: active.length, critical, tickets: active.slice(0, 5) };
  }, [maintTickets]);

  const openRequests = useMemo(
    () => serviceRequests.filter((r) => ['requested', 'confirmed', 'in_progress'].includes(r.status)),
    [serviceRequests]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Shift Workspace — ${ROLE_LABELS[user?.role] || 'Staff'}`}
        subtitle={`Daily operations queue at ${hotel?.hotelName || 'HotelEase'}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DA] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1E36]">
              <Radio className="h-3.5 w-3.5 text-emerald-600" />
              Shift Live
            </span>
            <Button variant="outline" size="sm" onClick={refreshAll}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Staff Role Quick Actions */}
      <div className="flex flex-wrap gap-2">
        {can('reservation.update') && (
          <>
            <Link to={ROUTES.STAFF_CHECK_IN}>
              <Button size="sm" variant="primary">
                <LogIn className="h-4 w-4" />
                Check In Guest
              </Button>
            </Link>
            <Link to={ROUTES.STAFF_CHECK_OUT}>
              <Button size="sm" variant="accent">
                <LogOut className="h-4 w-4" />
                Check Out Guest
              </Button>
            </Link>
          </>
        )}
        {can('reservation.create') && (
          <Link to={ROUTES.STAFF_RESERVATIONS}>
            <Button size="sm" variant="outline">
              <CalendarCheck className="h-4 w-4" />
              New Reservation
            </Button>
          </Link>
        )}
        {can('guest.manage') && (
          <Link to={ROUTES.STAFF_GUESTS}>
            <Button size="sm" variant="outline">
              <UserPlus className="h-4 w-4" />
              Guest Directory
            </Button>
          </Link>
        )}
        {can('housekeeping.view') && (
          <Link to={ROUTES.STAFF_HOUSEKEEPING}>
            <Button size="sm" variant="outline">
              <Sparkles className="h-4 w-4" />
              Housekeeping Board
            </Button>
          </Link>
        )}
        {can('maintenance.view') && (
          <Link to={ROUTES.STAFF_MAINTENANCE}>
            <Button size="sm" variant="outline">
              <Wrench className="h-4 w-4" />
              Maintenance Tickets
            </Button>
          </Link>
        )}
        {can('payment.view') && (
          <>
            <Link to={ROUTES.STAFF_SERVICES}>
              <Button size="sm" variant="outline">
                <ConciergeBell className="h-4 w-4" />
                Guest Services
              </Button>
            </Link>
            <Link to={ROUTES.STAFF_INVOICES}>
              <Button size="sm" variant="outline">
                <FileText className="h-4 w-4" />
                Folios & Billing
              </Button>
            </Link>
          </>
        )}
      </div>

      {loading && !data ? (
        <LoadingSkeleton rows={6} />
      ) : error ? (
        <ErrorState
          title="Unable to load shift workspace"
          message="Please retry to sync current property tasks."
          onRetry={refreshAll}
        />
      ) : (
        <>
          {/* Staff Operational KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Today's Arrivals"
              value={kpis.todaysCheckIns ?? 0}
              subtitle={`${pendingCheckIns.length} pending check-in`}
              icon={LogIn}
              tone="bg-emerald-50 text-emerald-700"
            />
            <StatCard
              label="Today's Departures"
              value={kpis.todaysCheckOuts ?? 0}
              subtitle={`${pendingCheckOuts.length} pending check-out`}
              icon={LogOut}
              tone="bg-amber-50 text-amber-700"
            />
            <StatCard
              label="Current Occupancy"
              value={`${kpis.occupancyRate ?? 0}%`}
              subtitle={`${kpis.occupiedRooms ?? 0} occupied • ${kpis.availableRooms ?? 0} available`}
              icon={BedDouble}
              tone="bg-[#0F1E36]/10 text-[#0F1E36]"
            />
            <StatCard
              label="Pending Bookings"
              value={kpis.pendingReservations ?? 0}
              subtitle={`${kpis.activeReservations ?? 0} active stays/bookings`}
              icon={CalendarCheck}
              tone="bg-blue-50 text-blue-700"
            />
            {can('housekeeping.view') && (
              <StatCard
                label="Housekeeping Tasks"
                value={hkSnapshot.activeCount}
                subtitle={`${hkSnapshot.dirtyRooms} rooms needing turnover`}
                icon={Sparkles}
                tone="bg-[#C89B3C]/15 text-[#8a681f]"
              />
            )}
            {can('maintenance.view') && (
              <StatCard
                label="Maintenance Requests"
                value={maintSnapshot.activeCount}
                subtitle={`${maintSnapshot.critical} critical blocks`}
                icon={Wrench}
                tone="bg-red-50 text-red-700"
              />
            )}
            {can('payment.view') && (
              <StatCard
                label="Guest Service Requests"
                value={openRequests.length || kpis.openServiceRequests || 0}
                subtitle="Active stay amenities & room service"
                icon={ConciergeBell}
                tone="bg-emerald-50 text-emerald-700"
              />
            )}
            <StatCard
              label="Available Rooms"
              value={kpis.availableRooms ?? 0}
              subtitle={`Out of ${kpis.totalRooms ?? 0} total rooms`}
              icon={DoorOpen}
              tone="bg-[#0F1E36]/10 text-[#0F1E36]"
            />
          </div>

          {/* Front Desk Arrivals & Departures Queues */}
          {can('reservation.view') && (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="border-[#E5E2DA]">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <LogIn className="h-4 w-4 text-emerald-600" />
                      Today's Arrivals Queue
                    </CardTitle>
                    <CardDescription>Guests scheduled to check in today</CardDescription>
                  </div>
                  {can('reservation.update') && (
                    <Link to={ROUTES.STAFF_CHECK_IN} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                      Check-In Desk →
                    </Link>
                  )}
                </CardHeader>
                <CardContent className="space-y-2">
                  {todaysArrivals.length === 0 ? (
                    <p className="py-6 text-center text-sm text-[#64748B]">No arrivals scheduled for today.</p>
                  ) : (
                    todaysArrivals.map((r) => (
                      <Link
                        key={r._id}
                        to={`/staff/reservations/${r._id}`}
                        className="flex items-center justify-between rounded-xl border border-[#E5E2DA] px-4 py-3 text-xs transition hover:border-[#C89B3C]"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0F1E36]">
                            {r.guestId?.firstName} {r.guestId?.lastName}
                          </p>
                          <p className="text-[#64748B]">
                            {r.reservationNumber} • {r.roomTypeId?.name}
                            {r.roomId?.roomNumber ? ` (#${r.roomId.roomNumber})` : ''}
                          </p>
                        </div>
                        <StatusBadge status={r.reservationStatus} />
                      </Link>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card className="border-[#E5E2DA]">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <LogOut className="h-4 w-4 text-amber-600" />
                      Today's Departures Queue
                    </CardTitle>
                    <CardDescription>Active rooms checking out today</CardDescription>
                  </div>
                  {can('reservation.update') && (
                    <Link to={ROUTES.STAFF_CHECK_OUT} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                      Check-Out Desk →
                    </Link>
                  )}
                </CardHeader>
                <CardContent className="space-y-2">
                  {todaysDepartures.length === 0 ? (
                    <p className="py-6 text-center text-sm text-[#64748B]">No departures scheduled today.</p>
                  ) : (
                    todaysDepartures.map((r) => (
                      <Link
                        key={r._id}
                        to={ROUTES.STAFF_CHECK_OUT}
                        className="flex items-center justify-between rounded-xl border border-[#E5E2DA] px-4 py-3 text-xs transition hover:border-[#C89B3C]"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0F1E36]">
                            {r.guestId?.firstName} {r.guestId?.lastName}
                          </p>
                          <p className="text-[#64748B]">
                            {r.reservationNumber} • Room {r.roomId?.roomNumber || 'Assigned'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={r.paymentStatus} />
                          <StatusBadge status={r.reservationStatus} />
                        </div>
                      </Link>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Department Task Boards & Live Feed */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {can('room.view') && (
              <Card className="border-[#E5E2DA]">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <DoorOpen className="h-4 w-4 text-[#C89B3C]" />
                    Room Readiness
                  </CardTitle>
                  <Link to={ROUTES.STAFF_ROOMS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                    View Grid
                  </Link>
                </CardHeader>
                <CardContent className="space-y-2">
                  {rooms.length === 0 ? (
                    <p className="text-xs text-[#64748B]">No rooms found.</p>
                  ) : (
                    rooms.slice(0, 6).map((r) => (
                      <Link
                        key={r._id}
                        to={`/staff/rooms/${r._id}`}
                        className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3 py-2 text-xs hover:bg-[#EFECE4]"
                      >
                        <span className="font-semibold text-[#0F1E36]">
                          Room {r.roomNumber}
                        </span>
                        <StatusBadge status={r.status} />
                      </Link>
                    ))
                  )}
                </CardContent>
              </Card>
            )}

            {can('housekeeping.view') && (
              <Card className="border-[#E5E2DA]">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="h-4 w-4 text-[#C89B3C]" />
                    Housekeeping Queue
                  </CardTitle>
                  <Link to={ROUTES.STAFF_HOUSEKEEPING} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                    Manage
                  </Link>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {hkSnapshot.tasks.length === 0 ? (
                    <p className="text-[#64748B]">No open housekeeping tasks.</p>
                  ) : (
                    hkSnapshot.tasks.map((t) => (
                      <div key={t._id} className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                        <span className="font-medium text-[#0F1E36]">
                          Room {t.roomId?.roomNumber || '—'} • {String(t.taskType || '').replace(/_/g, ' ')}
                        </span>
                        <StatusBadge status={t.status} />
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            )}

            {can('maintenance.view') && (
              <Card className="border-[#E5E2DA]">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Wrench className="h-4 w-4 text-[#C89B3C]" />
                    Maintenance Tickets
                  </CardTitle>
                  <Link to={ROUTES.STAFF_MAINTENANCE} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                    Tickets
                  </Link>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {maintSnapshot.tickets.length === 0 ? (
                    <p className="text-[#64748B]">No active engineering tickets.</p>
                  ) : (
                    maintSnapshot.tickets.map((m) => (
                      <div key={m._id} className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                        <span className="truncate font-medium text-[#0F1E36]">
                          Room {m.roomId?.roomNumber || '—'} • {m.issue}
                        </span>
                        <Badge variant={m.priority === 'critical' ? 'danger' : 'warning'}>{m.priority}</Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            )}

            {can('payment.view') ? (
              <Card className="border-[#E5E2DA]">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ConciergeBell className="h-4 w-4 text-[#C89B3C]" />
                    Service Requests
                  </CardTitle>
                  <Link to={ROUTES.STAFF_SERVICES} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                    Process
                  </Link>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {openRequests.length === 0 ? (
                    <p className="text-[#64748B]">All guest service requests fulfilled.</p>
                  ) : (
                    openRequests.slice(0, 5).map((req) => (
                      <div key={req._id} className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0F1E36]">{req.serviceName}</p>
                          <p className="text-[#64748B]">
                            Room {req.stayId?.roomId?.roomNumber || '—'} • {currency} {Number(req.total || 0).toFixed(2)}
                          </p>
                        </div>
                        <Badge variant="warning">{String(req.status).replace(/_/g, ' ')}</Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-[#E5E2DA]">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Bell className="h-4 w-4 text-[#C89B3C]" />
                    Shift Alerts
                  </CardTitle>
                  <Link to={ROUTES.STAFF_NOTIFICATIONS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                    All
                  </Link>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {notifications.length === 0 ? (
                    <p className="text-[#64748B]">No recent shift alerts.</p>
                  ) : (
                    notifications.slice(0, 5).map((n) => (
                      <div key={n._id} className="rounded-lg bg-[#F8F6F1] px-3 py-2">
                        <p className="font-semibold text-[#0F1E36]">{n.title}</p>
                        <p className="truncate text-[#64748B]">{n.message}</p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Recent Activity Feed */}
          <Card className="border-[#E5E2DA]">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="h-4 w-4 text-[#C89B3C]" />
                Recent Shift Notifications & Activity
              </CardTitle>
              <Link to={ROUTES.STAFF_NOTIFICATIONS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                Notification Center →
              </Link>
            </CardHeader>
            <CardContent className="grid gap-2 md:grid-cols-2">
              {notifications.length === 0 ? (
                <p className="text-xs text-[#64748B]">No notifications recorded yet.</p>
              ) : (
                notifications.slice(0, 6).map((n) => (
                  <div key={n._id} className="rounded-xl border border-[#E5E2DA] bg-[#F8F6F1]/50 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0F1E36]">{n.title}</span>
                      <span className="text-[11px] text-[#64748B]">
                        {n.createdAt ? new Date(n.createdAt).toLocaleTimeString() : ''}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[#64748B]">{n.message}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
