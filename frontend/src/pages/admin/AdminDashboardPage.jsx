import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BedDouble,
  Bell,
  Building2,
  CalendarCheck,
  CreditCard,
  DollarSign,
  DoorOpen,
  KeyRound,
  LogIn,
  LogOut,
  Percent,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
  Wallet,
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
import Badge from '../../components/common/Badge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import { ROUTES } from '../../constants/routes';
import { ROLE_LABELS } from '../../constants/roles';

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { current: hotel } = useSelector((state) => state.hotel);
  const { data, loading, error } = useSelector((state) => state.dashboard);
  const { items: rooms } = useSelector((state) => state.rooms);
  const { items: hkTasks } = useSelector((state) => state.housekeeping);
  const { items: maintTickets } = useSelector((state) => state.maintenance);
  const { items: notifications } = useSelector((state) => state.notifications);

  const [rangeDays, setRangeDays] = useState(30);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const currency = hotel?.currency || 'USD';
  const permissions = user?.permissions || [];
  const can = (perm) => user?.role === 'super_admin' || permissions.includes(perm);

  const refreshAll = () => {
    dispatch(fetchDashboardData());
    if (can('room.view')) dispatch(fetchRooms({ limit: 50 }));
    if (can('housekeeping.view')) dispatch(fetchHousekeepingTasks({ limit: 50 }));
    if (can('maintenance.view')) dispatch(fetchMaintenanceRequests({ limit: 50 }));
  };

  useEffect(() => {
    refreshAll();
  }, [dispatch, hotel?._id]);

  useEffect(() => {
    if (!can('reports.view')) return;
    let active = true;
    const loadAnalytics = async () => {
      setAnalyticsLoading(true);
      try {
        const endDate = new Date().toISOString().slice(0, 10);
        const startDate = new Date(Date.now() - (rangeDays - 1) * 86400000).toISOString().slice(0, 10);
        const res = await reportService.getAnalytics({ startDate, endDate });
        if (active) setAnalytics(res.data?.data || null);
      } catch {
        if (active) setAnalytics(null);
      } finally {
        if (active) setAnalyticsLoading(false);
      }
    };
    loadAnalytics();
    return () => {
      active = false;
    };
  }, [rangeDays, hotel?._id]);

  const kpis = data?.kpis || {};
  const statusOverview = data?.roomStatusOverview || {};
  const chartSeries = analytics?.revenueByDay || data?.revenueTrend || [];
  const maxRevenue = Math.max(...chartSeries.map((d) => d.revenue || 0), 1);

  const hkSnapshot = useMemo(() => {
    const pending = hkTasks.filter((t) => ['pending', 'assigned'].includes(t.status)).length;
    const inProgress = hkTasks.filter((t) => t.status === 'in_progress').length;
    const completed = hkTasks.filter((t) => ['completed', 'inspected'].includes(t.status)).length;
    const dirtyRooms = rooms.filter((r) => ['dirty', 'cleaning'].includes(r.housekeepingStatus) || r.status === 'dirty').length;
    return { pending, inProgress, completed, dirtyRooms };
  }, [hkTasks, rooms]);

  const maintSnapshot = useMemo(() => {
    const open = maintTickets.filter((t) => ['reported', 'assigned', 'in_progress'].includes(t.status));
    const critical = open.filter((t) => t.priority === 'critical');
    return { openCount: open.length, criticalTickets: critical, recentOpen: open.slice(0, 4) };
  }, [maintTickets]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Admin Console"
        subtitle={`Property oversight, financial analytics, and governance for ${hotel?.hotelName || 'HotelEase'}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DA] bg-white px-3 py-1.5 text-xs font-medium text-[#0F1E36]">
              <Radio className="h-3.5 w-3.5 text-emerald-600" />
              Live Telemetry
            </span>
            <Button variant="outline" size="sm" onClick={refreshAll}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Admin Management Quick Links */}
      <div className="flex flex-wrap gap-2">
        {can('users.view') && (
          <>
            <Link to={ROUTES.ADMIN_STAFF}>
              <Button size="sm" variant="primary">
                <UserCog className="h-4 w-4" />
                Staff Management
              </Button>
            </Link>
            <Link to={ROUTES.ADMIN_ROLES}>
              <Button size="sm" variant="outline">
                <KeyRound className="h-4 w-4" />
                Roles & Permissions
              </Button>
            </Link>
          </>
        )}
        {can('hotel.update') && (
          <Link to={ROUTES.ADMIN_SETTINGS}>
            <Button size="sm" variant="outline">
              <Building2 className="h-4 w-4" />
              Hotel Settings
            </Button>
          </Link>
        )}
        {can('reports.view') && (
          <Link to={ROUTES.ADMIN_REPORTS}>
            <Button size="sm" variant="outline">
              <BarChart3 className="h-4 w-4" />
              Full Reports
            </Button>
          </Link>
        )}
        {can('audit.view') && (
          <Link to={ROUTES.ADMIN_AUDIT_LOGS}>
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
          title="Unable to load executive dashboard"
          message="Verify connectivity and permissions, then retry."
          onRetry={refreshAll}
        />
      ) : (
        <>
          {/* 10 Core Admin KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard
              label="Total Rooms"
              value={kpis.totalRooms ?? 0}
              subtitle={`${kpis.cleaningRequired ?? 0} cleaning • ${kpis.maintenanceRooms ?? 0} maint`}
              icon={BedDouble}
              tone="bg-[#0F1E36]/10 text-[#0F1E36]"
            />
            <StatCard
              label="Available Rooms"
              value={kpis.availableRooms ?? 0}
              subtitle="Ready for immediate sale"
              icon={DoorOpen}
              tone="bg-emerald-50 text-emerald-700"
            />
            <StatCard
              label="Occupied Rooms"
              value={kpis.occupiedRooms ?? 0}
              subtitle={`${kpis.reservedRooms ?? 0} reserved arrivals`}
              icon={Users}
              tone="bg-blue-50 text-blue-700"
            />
            <StatCard
              label="Total Guests"
              value={kpis.totalGuests ?? 0}
              subtitle="Active CRM profiles"
              icon={Users}
              tone="bg-[#C89B3C]/15 text-[#8a681f]"
            />
            <StatCard
              label="Occupancy Rate"
              value={`${kpis.occupancyRate ?? 0}%`}
              subtitle={`ADR: ${currency} ${Number(kpis.averageDailyRate || 0).toFixed(2)}`}
              icon={Percent}
              tone="bg-[#0F1E36]/10 text-[#0F1E36]"
            />
            <StatCard
              label="Today's Check-ins"
              value={kpis.todaysCheckIns ?? 0}
              subtitle="Scheduled arrivals today"
              icon={LogIn}
              tone="bg-emerald-50 text-emerald-700"
            />
            <StatCard
              label="Today's Check-outs"
              value={kpis.todaysCheckOuts ?? 0}
              subtitle="Scheduled departures today"
              icon={LogOut}
              tone="bg-amber-50 text-amber-700"
            />
            <StatCard
              label="Active Reservations"
              value={kpis.activeReservations ?? 0}
              subtitle={`${kpis.pendingReservations ?? 0} pending confirmation`}
              icon={CalendarCheck}
              tone="bg-blue-50 text-blue-700"
            />
            <StatCard
              label="Total Revenue"
              value={`${currency} ${Number(kpis.totalRevenue || 0).toFixed(2)}`}
              subtitle={`Today: ${currency} ${Number(kpis.todayRevenue || 0).toFixed(2)}`}
              icon={DollarSign}
              tone="bg-emerald-50 text-emerald-700"
            />
            <StatCard
              label="Pending Payments"
              value={`${currency} ${Number(kpis.pendingPayments || 0).toFixed(2)}`}
              subtitle={`${kpis.pendingPaymentsCount ?? 0} open folio invoices`}
              icon={Wallet}
              tone="bg-amber-50 text-amber-700"
            />
          </div>

          {/* Revenue Overview + Room Status Distribution */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="border-[#E5E2DA] lg:col-span-2">
              <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Revenue Overview & Occupancy Trend</CardTitle>
                  <CardDescription>
                    Settled collections in {currency} • Monthly Total: {currency}{' '}
                    {Number(kpis.monthlyRevenue || 0).toFixed(2)}
                  </CardDescription>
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
                {analyticsLoading ? (
                  <LoadingSkeleton rows={3} />
                ) : chartSeries.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#64748B]">
                    No settled payments in the selected {rangeDays}-day window.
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

            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Room Status Overview</CardTitle>
                  <CardDescription>Property-wide inventory split</CardDescription>
                </div>
                <Link to={ROUTES.ADMIN_ROOMS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  Manage →
                </Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { key: 'available', label: 'Available', count: statusOverview.available ?? 0, dot: 'bg-emerald-500' },
                  { key: 'occupied', label: 'Occupied', count: statusOverview.occupied ?? 0, dot: 'bg-[#0F1E36]' },
                  { key: 'reserved', label: 'Reserved', count: statusOverview.reserved ?? 0, dot: 'bg-blue-500' },
                  { key: 'cleaning', label: 'Cleaning / Dirty', count: (statusOverview.cleaning ?? 0) + (statusOverview.dirty ?? 0), dot: 'bg-amber-500' },
                  { key: 'maintenance', label: 'Maintenance', count: statusOverview.maintenance ?? 0, dot: 'bg-red-500' },
                  { key: 'out_of_service', label: 'Out of Service', count: statusOverview.out_of_service ?? 0, dot: 'bg-slate-400' },
                ].map((row) => (
                  <Link
                    key={row.key}
                    to={`${ROUTES.ADMIN_ROOMS}?status=${row.key}`}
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
          </div>

          {/* Analytics Breakdown + Operations Alerts + Staff Activity + Notifications */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3 className="h-4 w-4 text-[#C89B3C]" />
                  Channel & Room Analytics
                </CardTitle>
                <Link to={ROUTES.ADMIN_REPORTS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  Details
                </Link>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {(analytics?.bookingsBySource || []).length === 0 ? (
                  <p className="text-[#64748B]">No reservation channel activity in window.</p>
                ) : (
                  analytics.bookingsBySource.map((b) => (
                    <div key={b.source} className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                      <span className="capitalize font-semibold text-[#0F1E36]">
                        {String(b.source || 'direct').replace(/_/g, ' ')}
                      </span>
                      <span className="text-[#64748B]">
                        {b.bookings} stays • {currency} {Number(b.revenue || 0).toFixed(0)}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-[#C89B3C]" />
                  Housekeeping Overview
                </CardTitle>
                <Link to={ROUTES.ADMIN_HOUSEKEEPING} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  Open
                </Link>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-amber-50 p-2.5">
                  <p className="text-amber-800">Dirty Rooms</p>
                  <p className="text-lg font-bold text-amber-900">{hkSnapshot.dirtyRooms}</p>
                </div>
                <div className="rounded-lg bg-blue-50 p-2.5">
                  <p className="text-blue-800">In Progress</p>
                  <p className="text-lg font-bold text-blue-900">{hkSnapshot.inProgress}</p>
                </div>
                <div className="rounded-lg bg-slate-100 p-2.5">
                  <p className="text-slate-700">Pending Queue</p>
                  <p className="text-lg font-bold text-slate-900">{hkSnapshot.pending}</p>
                </div>
                <div className="rounded-lg bg-emerald-50 p-2.5">
                  <p className="text-emerald-800">Completed</p>
                  <p className="text-lg font-bold text-emerald-900">{hkSnapshot.completed}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Wrench className="h-4 w-4 text-[#C89B3C]" />
                  Maintenance Alerts
                </CardTitle>
                <Link to={ROUTES.ADMIN_MAINTENANCE} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  Inspect
                </Link>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-lg bg-red-50 px-3 py-2 text-red-800">
                  <span className="font-semibold">Critical Room Locks</span>
                  <span className="font-bold">{maintSnapshot.criticalTickets.length}</span>
                </div>
                {maintSnapshot.recentOpen.length === 0 ? (
                  <p className="text-[#64748B]">All engineering issues resolved.</p>
                ) : (
                  maintSnapshot.recentOpen.map((m) => (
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

            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bell className="h-4 w-4 text-[#C89B3C]" />
                  Notifications
                </CardTitle>
                <Link to={ROUTES.ADMIN_NOTIFICATIONS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  All
                </Link>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {notifications.length === 0 ? (
                  <p className="text-[#64748B]">No recent property notifications.</p>
                ) : (
                  notifications.slice(0, 4).map((n) => (
                    <div key={n._id} className="rounded-lg bg-[#F8F6F1] px-3 py-2">
                      <p className="font-semibold text-[#0F1E36]">{n.title}</p>
                      <p className="truncate text-[#64748B]">{n.message}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Payments + Staff Activity Audit Feed */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CreditCard className="h-4 w-4 text-[#C89B3C]" />
                    Recent Payments
                  </CardTitle>
                  <CardDescription>Latest folio settlements & refunds</CardDescription>
                </div>
                <Link to={ROUTES.ADMIN_PAYMENTS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                  Payment Ledger →
                </Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {(data?.recentPayments || []).length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#64748B]">No payments recorded yet.</p>
                ) : (
                  data.recentPayments.map((p) => (
                    <div key={p._id} className="flex items-center justify-between rounded-xl border border-[#E5E2DA] px-4 py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-[#0F1E36]">
                          {p.guestId?.firstName} {p.guestId?.lastName} • {p.invoiceId?.invoiceNumber || 'Invoice'}
                        </p>
                        <p className="capitalize text-[#64748B]">
                          {String(p.method || '').replace(/_/g, ' ')} • {new Date(p.paidAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#0F1E36]">
                          {currency} {Number(p.amount || 0).toFixed(2)}
                        </p>
                        <StatusBadge status={p.status} />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="border-[#E5E2DA]">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Activity className="h-4 w-4 text-[#C89B3C]" />
                    Staff & Security Activity
                  </CardTitle>
                  <CardDescription>Recent audited actions across teams</CardDescription>
                </div>
                {can('audit.view') && (
                  <Link to={ROUTES.ADMIN_AUDIT_LOGS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                    Audit Trail →
                  </Link>
                )}
              </CardHeader>
              <CardContent className="space-y-2">
                {(data?.recentAuditActivity || []).length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#64748B]">No staff activity logged yet.</p>
                ) : (
                  data.recentAuditActivity.map((log) => (
                    <div key={log._id} className="flex items-center justify-between rounded-xl border border-[#E5E2DA] px-4 py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-[#0F1E36]">
                          {log.actor?.name || 'System'}{' '}
                          <span className="font-normal text-[#64748B]">
                            ({ROLE_LABELS[log.actorRole] || log.actorRole || 'staff'})
                          </span>
                        </p>
                        <p className="text-[#64748B]">
                          {log.entity} • {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Badge variant="primary">{log.action}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Bookings Table */}
          <Card className="border-[#E5E2DA]">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>Latest reservation activity across channels</CardDescription>
              </div>
              <Link to={ROUTES.ADMIN_RESERVATIONS} className="text-xs font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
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
                            <Link to={`/admin/reservations/${r._id}`} className="hover:text-[#C89B3C]">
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
