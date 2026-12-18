import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Activity,
  BedDouble,
  CalendarCheck,
  DollarSign,
  DoorOpen,
  FileText,
  LogIn,
  LogOut,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Wrench,
} from 'lucide-react';
import { fetchDashboardData } from '../../redux/dashboardSlice';
import { fetchRooms } from '../../redux/roomSlice';
import { fetchHousekeepingTasks } from '../../redux/housekeepingSlice';
import { fetchMaintenanceRequests } from '../../redux/maintenanceSlice';
import { reportService } from '../../services/operationsService';
import PageHeader from '../../components/layout/PageHeader';
import StatCard from '../../components/dashboard/StatCard';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import { ROUTES } from '../../constants/routes';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { current: hotel } = useSelector((state) => state.hotel);
  const { data, loading, error } = useSelector((state) => state.dashboard);
  const { items: rooms } = useSelector((state) => state.rooms);
  const { items: hkTasks } = useSelector((state) => state.housekeeping);
  const { items: maintTickets } = useSelector((state) => state.maintenance);
  const { items: notifications } = useSelector((state) => state.notifications);

  const [rangeDays, setRangeDays] = useState(7);
  const [rangeRevenue, setRangeRevenue] = useState([]);
  const [rangeLoading, setRangeLoading] = useState(false);

  const currency = hotel?.currency || 'USD';
  const permissions = user?.permissions || [];
  const can = (perm) => user?.role === 'super_admin' || permissions.includes(perm);

  const refreshAll = () => {
    dispatch(fetchDashboardData());
    if (can('room.view')) dispatch(fetchRooms({ limit: 8 }));
    if (can('housekeeping.view')) dispatch(fetchHousekeepingTasks({ limit: 50 }));
    if (can('maintenance.view')) dispatch(fetchMaintenanceRequests({ limit: 50 }));
  };

  useEffect(() => {
    refreshAll();
  }, [dispatch, hotel?._id]);

  useEffect(() => {
    if (!can('reports.view')) return;
    let active = true;
    const loadRange = async () => {
      setRangeLoading(true);
      try {
        const endDate = new Date().toISOString().slice(0, 10);
        const startDate = new Date(Date.now() - (rangeDays - 1) * 86400000).toISOString().slice(0, 10);
        const res = await reportService.getAnalytics({ startDate, endDate });
        if (active) setRangeRevenue(res.data?.data?.revenueByDay || []);
      } catch {
        if (active) setRangeRevenue([]);
      } finally {
        if (active) setRangeLoading(false);
      }
    };
    loadRange();
    return () => {
      active = false;
    };
  }, [rangeDays, hotel?._id]);

  const kpis = data?.kpis || {};
  const statusOverview = data?.roomStatusOverview || {};
  const chartSeries = rangeDays === 7 && !rangeRevenue.length ? data?.revenueTrend || [] : rangeRevenue;
  const maxRevenue = Math.max(...chartSeries.map((d) => d.revenue || 0), 1);

  const hkSnapshot = useMemo(() => {
    const counts = { dirty: 0, cleaning: 0, inspected: 0, ready: 0 };
    rooms.forEach((r) => {
      if (r.housekeepingStatus === 'dirty') counts.dirty += 1;
      else if (r.housekeepingStatus === 'in_progress') counts.cleaning += 1;
      else if (r.housekeepingStatus === 'inspected') counts.inspected += 1;
      else if (r.housekeepingStatus === 'clean' || r.housekeepingStatus === 'ready') counts.ready += 1;
    });
    const pendingTasks = hkTasks.filter((t) => ['pending', 'assigned', 'in_progress'].includes(t.status)).length;
    return { ...counts, pendingTasks };
  }, [rooms, hkTasks]);

  const maintSnapshot = useMemo(() => {
    const active = maintTickets.filter((t) => ['reported', 'assigned', 'in_progress'].includes(t.status));
    const critical = active.filter((t) => t.priority === 'critical').length;
    const inProgress = maintTickets.filter((t) => t.status === 'in_progress').length;
    const resolved = maintTickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length;
    return { active: active.length, critical, inProgress, resolved };
  }, [maintTickets]);

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${getGreeting()}, ${user?.name?.split(' ')[0] || 'Team'}`}
        subtitle={`Here's what's happening at ${hotel?.hotelName || 'HotelEase'} today — ${todayFormatted}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DA] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1E36]">
              <Radio className="h-3.5 w-3.5 text-emerald-600" />
              Live Sync
            </span>
            <Button variant="outline" size="sm" onClick={refreshAll}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Permission-aware Quick Actions */}
      <div className="flex flex-wrap gap-2.5">
        {can('reservation.create') && (
          <Link to={ROUTES.RESERVATIONS}>
            <Button size="sm" variant="primary">
              <CalendarCheck className="h-4 w-4" />
              New Reservation
            </Button>
          </Link>
        )}
        {can('reservation.update') && (
          <>
            <Link to={ROUTES.CHECK_IN}>
              <Button size="sm" variant="accent">
                <LogIn className="h-4 w-4" />
                Check In
              </Button>
            </Link>
            <Link to={ROUTES.CHECK_OUT}>
              <Button size="sm" variant="outline">
                <LogOut className="h-4 w-4" />
                Check Out
              </Button>
            </Link>
          </>
        )}
        {can('guest.manage') && (
          <Link to={ROUTES.GUESTS}>
            <Button size="sm" variant="outline">
              <UserPlus className="h-4 w-4" />
              Add Guest
            </Button>
          </Link>
        )}
        {can('room.manage') && (
          <Link to={ROUTES.ROOMS}>
            <Button size="sm" variant="outline">
              <BedDouble className="h-4 w-4" />
              Add Room
            </Button>
          </Link>
        )}
        {can('invoice.create') && (
          <Link to={ROUTES.INVOICES}>
            <Button size="sm" variant="outline">
              <FileText className="h-4 w-4" />
              Invoices
            </Button>
          </Link>
        )}
        {can('payment.view') && (
          <Link to={ROUTES.SERVICES}>
            <Button size="sm" variant="outline">
              <Sparkles className="h-4 w-4" />
              Guest Services
            </Button>
          </Link>
        )}
        {can('housekeeping.view') && (
          <Link to={ROUTES.HOUSEKEEPING}>
            <Button size="sm" variant="outline">
              <Sparkles className="h-4 w-4" />
              Housekeeping
            </Button>
          </Link>
        )}
        {can('maintenance.view') && (
          <Link to={ROUTES.MAINTENANCE}>
            <Button size="sm" variant="outline">
              <Wrench className="h-4 w-4" />
              Maintenance
            </Button>
          </Link>
        )}
        {can('audit.view') && (
          <Link to={ROUTES.AUDIT_LOGS}>
            <Button size="sm" variant="outline">
              <ShieldCheck className="h-4 w-4" />
              Audit Logs
            </Button>
          </Link>
        )}
      </div>

      {loading && !data ? (
        <LoadingSkeleton rows={6} />
      ) : error ? (
        <ErrorState
          title="Unable to load dashboard data"
          message="Something went wrong while retrieving hotel information."
          onRetry={refreshAll}
        />
      ) : (
        <>
          {/* Primary KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Rooms"
              value={kpis.totalRooms ?? 0}
              subtitle={`${kpis.availableRooms ?? 0} avail • ${kpis.occupiedRooms ?? 0} occ • ${kpis.reservedRooms ?? 0} res`}
              icon={BedDouble}
              tone="bg-[#0F1E36]/10 text-[#0F1E36]"
            />
            <StatCard
              label="Occupancy Rate"
              value={`${kpis.occupancyRate ?? 0}%`}
              subtitle={
                can('reports.view') || can('payment.view')
                  ? `ADR: ${currency} ${Number(kpis.averageDailyRate || 0).toFixed(2)}`
                  : `${kpis.occupiedRooms ?? 0} of ${kpis.totalRooms ?? 0} rooms occupied`
              }
              icon={TrendingUp}
              tone="bg-[#C89B3C]/15 text-[#8a681f]"
            />
            {can('reports.view') || can('payment.view') ? (
              <StatCard
                label="Today's Revenue"
                value={`${currency} ${Number(kpis.todayRevenue || 0).toFixed(2)}`}
                subtitle={`${kpis.todaysCheckIns ?? 0} arrivals • ${kpis.todaysCheckOuts ?? 0} departures`}
                icon={DollarSign}
                tone="bg-emerald-50 text-emerald-700"
              />
            ) : (
              <StatCard
                label="Room Readiness"
                value={hkSnapshot.dirty + hkSnapshot.cleaning}
                subtitle={`${hkSnapshot.ready + hkSnapshot.inspected} clean/inspected • ${hkSnapshot.pendingTasks} HK tasks`}
                icon={Sparkles}
                tone="bg-emerald-50 text-emerald-700"
              />
            )}
            <StatCard
              label="Pending Bookings"
              value={kpis.pendingReservations ?? 0}
              subtitle={`${kpis.cleaningRequired ?? 0} cleaning • ${kpis.maintenanceRooms ?? 0} maintenance`}
              icon={CalendarCheck}
              tone="bg-amber-50 text-amber-700"
            />
          </div>

          {/* Room Status Distribution + Revenue Chart */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Room Status</CardTitle>
                  <CardDescription>Click any status to inspect rooms</CardDescription>
                </div>
                <Link to={ROUTES.ROOMS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  View Grid →
                </Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { key: 'available', label: 'Available', count: statusOverview.available ?? 0, dot: 'bg-emerald-500' },
                  { key: 'occupied', label: 'Occupied', count: statusOverview.occupied ?? 0, dot: 'bg-[#0F1E36]' },
                  { key: 'reserved', label: 'Reserved', count: statusOverview.reserved ?? 0, dot: 'bg-blue-500' },
                  { key: 'cleaning', label: 'Cleaning', count: (statusOverview.cleaning ?? 0) + (statusOverview.dirty ?? 0), dot: 'bg-amber-500' },
                  { key: 'maintenance', label: 'Maintenance', count: statusOverview.maintenance ?? 0, dot: 'bg-red-500' },
                  { key: 'out_of_service', label: 'Out of Service', count: statusOverview.out_of_service ?? 0, dot: 'bg-slate-400' },
                ].map((row) => (
                  <Link
                    key={row.key}
                    to={`${ROUTES.ROOMS}?status=${row.key}`}
                    className="flex items-center justify-between rounded-xl border border-[#E5E2DA] bg-[#F8F6F1]/60 px-3.5 py-2.5 text-sm transition hover:border-[#C89B3C]"
                  >
                    <span className="flex items-center gap-2.5 font-medium text-[#0F1E36]">
                      <span className={`h-2.5 w-2.5 rounded-full ${row.dot}`} />
                      {row.label}
                    </span>
                    <span className="font-bold text-[#0F1E36]">{row.count}</span>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {can('reports.view') ? (
              <Card className="border-[#E5E2DA] lg:col-span-2">
                <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>Revenue Trend</CardTitle>
                    <CardDescription>Settled payments in {currency}</CardDescription>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-[#F8F6F1] p-0.5">
                    {[7, 30, 90].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setRangeDays(days)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                          rangeDays === days ? 'bg-[#0F1E36] text-white' : 'text-[#64748B] hover:text-[#0F1E36]'
                        }`}
                      >
                        {days}D
                      </button>
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  {rangeLoading ? (
                    <LoadingSkeleton rows={3} />
                  ) : chartSeries.length === 0 ? (
                    <p className="py-12 text-center text-sm text-[#64748B]">
                      No settled payments recorded in the selected {rangeDays}-day window.
                    </p>
                  ) : (
                    <div className="flex h-52 items-end gap-2 overflow-x-auto pt-4">
                      {chartSeries.slice(-14).map((bar) => {
                        const heightPct = Math.max(8, Math.round(((bar.revenue || 0) / maxRevenue) * 100));
                        return (
                          <div key={bar.date} className="flex min-w-[36px] flex-1 flex-col items-center gap-1.5">
                            <span className="text-[10px] font-semibold text-[#0F1E36]">
                              {Number(bar.revenue || 0).toFixed(0)}
                            </span>
                            <div className="flex h-36 w-full items-end justify-center rounded-t-lg bg-[#F8F6F1]">
                              <div
                                style={{ height: `${heightPct}%` }}
                                className="w-full max-w-[40px] rounded-t-lg bg-[#0F1E36] transition-all"
                                title={`${bar.date}: ${currency} ${Number(bar.revenue || 0).toFixed(2)}`}
                              />
                            </div>
                            <span className="text-[10px] text-[#64748B]">{bar.date?.slice(5)}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-[#E5E2DA] lg:col-span-2">
                <CardHeader>
                  <CardTitle>Daily Department Focus</CardTitle>
                  <CardDescription>Live shift priorities tailored to your assigned role</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E5E2DA] bg-[#F8F6F1]/70 p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Arrivals & Departures</p>
                    <p className="mt-1 text-2xl font-bold text-[#0F1E36]">
                      {kpis.todaysCheckIns ?? 0} / {kpis.todaysCheckOuts ?? 0}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">Scheduled check-ins and check-outs today</p>
                  </div>
                  <div className="rounded-xl border border-[#E5E2DA] bg-[#F8F6F1]/70 p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">Active Floor Queues</p>
                    <p className="mt-1 text-2xl font-bold text-[#0F1E36]">
                      {hkSnapshot.pendingTasks} HK • {maintSnapshot.active} Maint
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {maintSnapshot.critical} critical maintenance tickets open
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Operational Snapshots: Live Rooms, Housekeeping, Maintenance, Activity */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <DoorOpen className="h-4 w-4 text-[#C89B3C]" />
                  Live Rooms
                </CardTitle>
                <Link to={ROUTES.ROOMS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  View All
                </Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {rooms.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No rooms configured yet.</p>
                ) : (
                  rooms.slice(0, 5).map((r) => (
                    <Link
                      key={r._id}
                      to={`/rooms/${r._id}`}
                      className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3 py-2 text-xs hover:bg-[#EFECE4]"
                    >
                      <span className="font-semibold text-[#0F1E36]">
                        {r.roomNumber} <span className="font-normal text-[#64748B]">• {r.roomTypeId?.name}</span>
                      </span>
                      <StatusBadge status={r.status} />
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-[#C89B3C]" />
                  Housekeeping
                </CardTitle>
                <Link to={ROUTES.HOUSEKEEPING} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  Open
                </Link>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                  <span className="text-[#64748B]">Dirty</span>
                  <span className="font-bold text-red-700">{hkSnapshot.dirty}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                  <span className="text-[#64748B]">Cleaning in Progress</span>
                  <span className="font-bold text-amber-700">{hkSnapshot.cleaning}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                  <span className="text-[#64748B]">Inspected</span>
                  <span className="font-bold text-blue-700">{hkSnapshot.inspected}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                  <span className="text-[#64748B]">Ready / Clean</span>
                  <span className="font-bold text-emerald-700">{hkSnapshot.ready}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Wrench className="h-4 w-4 text-[#C89B3C]" />
                  Maintenance
                </CardTitle>
                <Link to={ROUTES.MAINTENANCE} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  Open
                </Link>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                  <span className="text-[#64748B]">Active Issues</span>
                  <span className="font-bold text-[#0F1E36]">{maintSnapshot.active}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-red-50/70 px-3 py-2">
                  <span className="font-medium text-red-800">Critical Issues</span>
                  <span className="font-bold text-red-700">{maintSnapshot.critical}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                  <span className="text-[#64748B]">In Progress</span>
                  <span className="font-bold text-amber-700">{maintSnapshot.inProgress}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                  <span className="text-[#64748B]">Resolved / Closed</span>
                  <span className="font-bold text-emerald-700">{maintSnapshot.resolved}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Activity className="h-4 w-4 text-[#C89B3C]" />
                  Recent Activity
                </CardTitle>
                <Link to={ROUTES.NOTIFICATIONS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  All
                </Link>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-[#64748B]">No recent activity.</p>
                ) : (
                  notifications.slice(0, 4).map((n) => (
                    <div key={n._id} className="rounded-lg bg-[#F8F6F1] px-3 py-2">
                      <p className="font-semibold text-[#0F1E36] truncate">{n.title}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{n.message}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Arrivals & Departures */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Today&apos;s Arrivals ({data?.todaysArrivals?.length || 0})</CardTitle>
                  <CardDescription>Scheduled check-ins for today</CardDescription>
                </div>
                <Link to={ROUTES.CHECK_IN} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  View All →
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {(data?.todaysArrivals || []).length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#64748B]">No scheduled arrivals today.</p>
                ) : (
                  data.todaysArrivals.map((r) => (
                    <Link
                      key={r._id}
                      to={`/reservations/${r._id}`}
                      className="flex items-center justify-between rounded-xl border border-[#E5E2DA] px-4 py-3 transition hover:border-[#C89B3C]"
                    >
                      <div>
                        <p className="font-semibold text-[#0F1E36]">
                          {r.guestId?.firstName} {r.guestId?.lastName}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {r.reservationNumber} • {r.roomTypeId?.name}
                          {r.roomId?.roomNumber ? ` • Room ${r.roomId.roomNumber}` : ''}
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
                  <CardTitle>Today&apos;s Departures ({data?.todaysDepartures?.length || 0})</CardTitle>
                  <CardDescription>Scheduled check-outs for today</CardDescription>
                </div>
                <Link to={ROUTES.CHECK_OUT} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  View All →
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {(data?.todaysDepartures || []).length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#64748B]">No departures scheduled today.</p>
                ) : (
                  data.todaysDepartures.map((r) => (
                    <Link
                      key={r._id}
                      to={ROUTES.CHECK_OUT}
                      className="flex items-center justify-between rounded-xl border border-[#E5E2DA] px-4 py-3 transition hover:border-[#C89B3C]"
                    >
                      <div>
                        <p className="font-semibold text-[#0F1E36]">
                          {r.guestId?.firstName} {r.guestId?.lastName}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {r.reservationNumber} • Room {r.roomId?.roomNumber || 'Assigned'}
                        </p>
                      </div>
                      <StatusBadge status={r.paymentStatus} />
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Reservations */}
          <Card className="border-[#E5E2DA]">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Reservations</CardTitle>
                <CardDescription>Latest bookings across all channels</CardDescription>
              </div>
              <Link to={ROUTES.RESERVATIONS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                All Reservations →
              </Link>
            </CardHeader>
            <CardContent>
              {(data?.recentReservations || []).length === 0 ? (
                <p className="py-6 text-center text-sm text-[#64748B]">No reservations created yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E2DA] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        <th className="py-2.5 pr-4">Reservation</th>
                        <th className="py-2.5 px-3">Guest</th>
                        <th className="py-2.5 px-3">Room</th>
                        <th className="py-2.5 px-3">Dates</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Payment</th>
                        <th className="py-2.5 pl-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1EFEA]">
                      {data.recentReservations.map((r) => (
                        <tr key={r._id} className="hover:bg-[#F8F6F1]/60">
                          <td className="py-2.5 pr-4 font-semibold text-[#0F1E36]">
                            <Link to={`/reservations/${r._id}`} className="hover:text-[#C89B3C]">
                              {r.reservationNumber}
                            </Link>
                          </td>
                          <td className="py-2.5 px-3">
                            {r.guestId?.firstName} {r.guestId?.lastName}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-[#64748B]">
                            {r.roomTypeId?.name}
                            {r.roomId?.roomNumber ? ` (#${r.roomId.roomNumber})` : ''}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-[#64748B]">
                            {new Date(r.checkInDate).toLocaleDateString()} → {new Date(r.checkOutDate).toLocaleDateString()}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-[#0F1E36]">
                            {currency} {Number(r.totalAmount || 0).toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3">
                            <StatusBadge status={r.paymentStatus} />
                          </td>
                          <td className="py-2.5 pl-3">
                            <StatusBadge status={r.reservationStatus} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
