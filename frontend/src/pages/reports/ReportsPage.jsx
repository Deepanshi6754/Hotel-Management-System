import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { BarChart3, Calendar, DollarSign, Percent, Users } from 'lucide-react';
import { reportService } from '../../services/operationsService';
import PageHeader from '../../components/layout/PageHeader';
import StatCard from '../../components/dashboard/StatCard';
import Card, { CardContent, CardHeader, CardTitle, CardDescription } from '../../components/common/Card';
import Select from '../../components/common/Select';
import Table from '../../components/common/Table';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';

export default function ReportsPage() {
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [preset, setPreset] = useState('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async (selectedPreset = preset, customStart = startDate, customEnd = endDate) => {
    setLoading(true);
    setError('');
    try {
      const params =
        selectedPreset === 'custom' && (customStart || customEnd)
          ? { startDate: customStart, endDate: customEnd }
          : { preset: selectedPreset };
      const res = await reportService.getAnalytics(params);
      setData(res.data?.data || null);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load analytics';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (preset === 'custom' && !startDate && !endDate) return;
    loadAnalytics(preset, startDate, endDate);
  }, [preset, startDate, endDate, hotel?._id]);

  const summary = data?.summary || {};

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Executive Analytics"
        subtitle="Real-time financial performance, room category yields, booking channels, and operations"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={preset}
              onChange={(e) => setPreset(e.target.value)}
              placeholder=""
              options={[
                { value: 'today', label: 'Today' },
                { value: 'week', label: 'Last 7 Days' },
                { value: 'month', label: 'This Month' },
                { value: 'last_month', label: 'Last Month' },
                { value: 'custom', label: 'Custom Dates' },
              ]}
            />
            {preset === 'custom' && (
              <>
                <input
                  type="date"
                  aria-label="Report start date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="rounded-xl border border-[#DFD8CA] bg-white px-2.5 py-2 text-xs text-[#0F1E36] outline-none focus:border-[#0F1E36]"
                />
                <input
                  type="date"
                  aria-label="Report end date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="rounded-xl border border-[#DFD8CA] bg-white px-2.5 py-2 text-xs text-[#0F1E36] outline-none focus:border-[#0F1E36]"
                />
              </>
            )}
          </div>
        }
      />

      {loading && !data ? (
        <LoadingSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadAnalytics(preset)} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Settled Revenue"
              value={`${currency} ${Number(summary.totalRevenue || 0).toFixed(2)}`}
              subtitle="Completed payments in period"
              icon={DollarSign}
              tone="bg-emerald-50 text-emerald-700"
            />
            <StatCard
              label="Reservations"
              value={summary.totalReservations ?? 0}
              subtitle={`${summary.cancellations ?? 0} cancelled`}
              icon={Calendar}
              tone="bg-[#0F1E36]/10 text-[#0F1E36]"
            />
            <StatCard
              label="Cancellation Rate"
              value={`${summary.cancellationRate ?? 0}%`}
              subtitle="Cancelled / Total bookings"
              icon={Percent}
              tone="bg-amber-50 text-amber-700"
            />
            <StatCard
              label="Active Guest Profiles"
              value={summary.totalGuests ?? 0}
              subtitle="Registered CRM guests"
              icon={Users}
              tone="bg-[#C89B3C]/15 text-[#9c7624]"
            />
          </div>

          {/* Admin Financial Overview */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Room Charge Revenue"
              value={`${currency} ${Number(summary.roomRevenue || 0).toFixed(2)}`}
              subtitle="Nightly accommodation folios"
              icon={BarChart3}
              tone="bg-[#0F1E36]/10 text-[#0F1E36]"
            />
            <StatCard
              label="Service & Add-on Revenue"
              value={`${currency} ${Number(summary.serviceRevenue || 0).toFixed(2)}`}
              subtitle="Dining, laundry, spa & transfers"
              icon={DollarSign}
              tone="bg-blue-50 text-blue-700"
            />
            <StatCard
              label="Pending Balances"
              value={`${currency} ${Number(summary.pendingBalance || 0).toFixed(2)}`}
              subtitle={`${summary.pendingInvoicesCount ?? 0} open invoices`}
              icon={Calendar}
              tone="bg-amber-50 text-amber-700"
            />
            <StatCard
              label="Refund Summary"
              value={`${currency} ${Number(summary.refundedAmount || 0).toFixed(2)}`}
              subtitle={`${summary.refundCount ?? 0} refunded transactions`}
              icon={Percent}
              tone="bg-red-50 text-red-700"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-[#E5E2DA]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-[#C89B3C]" />
                  Room Category Performance
                </CardTitle>
                <CardDescription>Bookings, room nights sold, and revenue by room tier</CardDescription>
              </CardHeader>
              <CardContent>
                <Table
                  keyField="roomTypeId"
                  data={data?.roomPerformance || []}
                  emptyMessage="No reservation performance data in this period."
                  columns={[
                    { key: 'name', label: 'Room Category' },
                    { key: 'bookings', label: 'Bookings' },
                    { key: 'nights', label: 'Room Nights' },
                    {
                      key: 'revenue',
                      label: 'Revenue',
                      render: (r) => `${currency} ${Number(r.revenue || 0).toFixed(2)}`,
                    },
                  ]}
                />
              </CardContent>
            </Card>

            <Card className="border-[#E5E2DA]">
              <CardHeader>
                <CardTitle>Revenue by Payment Method</CardTitle>
                <CardDescription>Breakdown of settled transactions by payment channel</CardDescription>
              </CardHeader>
              <CardContent>
                <Table
                  keyField="method"
                  data={data?.paymentsByMethod || []}
                  emptyMessage="No payment transactions in this period."
                  columns={[
                    {
                      key: 'method',
                      label: 'Method',
                      render: (m) => <span className="capitalize font-medium">{String(m.method || '').replace(/_/g, ' ')}</span>,
                    },
                    { key: 'count', label: 'Transactions' },
                    {
                      key: 'amount',
                      label: 'Collected',
                      render: (m) => `${currency} ${Number(m.amount || 0).toFixed(2)}`,
                    },
                  ]}
                />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="border-[#E5E2DA]">
              <CardHeader>
                <CardTitle>Booking Channels</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {(data?.bookingsBySource || []).length === 0 ? (
                  <p className="text-[#64748B]">No bookings in period.</p>
                ) : (
                  data.bookingsBySource.map((b) => (
                    <div key={b.source} className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                      <span className="capitalize font-medium text-[#0F1E36]">{String(b.source || 'direct').replace(/_/g, ' ')}</span>
                      <span className="text-xs text-[#64748B]">
                        {b.bookings} bookings • {currency} {Number(b.revenue || 0).toFixed(0)}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="border-[#E5E2DA]">
              <CardHeader>
                <CardTitle>Housekeeping Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {(data?.housekeepingPerformance || []).length === 0 ? (
                  <p className="text-[#64748B]">No housekeeping tasks in period.</p>
                ) : (
                  data.housekeepingPerformance.map((h) => (
                    <div key={h.status} className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                      <span className="capitalize font-medium text-[#0F1E36]">{String(h.status || '').replace(/_/g, ' ')}</span>
                      <span className="font-bold text-[#0F1E36]">{h.count}</span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="border-[#E5E2DA]">
              <CardHeader>
                <CardTitle>Maintenance Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {(data?.maintenanceSummary || []).length === 0 ? (
                  <p className="text-[#64748B]">No maintenance tickets in period.</p>
                ) : (
                  data.maintenanceSummary.map((m) => (
                    <div key={m.status} className="flex items-center justify-between rounded-lg bg-[#F8F6F1] px-3 py-2">
                      <span className="capitalize font-medium text-[#0F1E36]">{String(m.status || '').replace(/_/g, ' ')}</span>
                      <span className="font-bold text-[#0F1E36]">{m.count}</span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="border-[#E5E2DA]">
            <CardHeader>
              <CardTitle>Staff Activity Summary</CardTitle>
              <CardDescription>Audited operational actions performed by team members in selected period</CardDescription>
            </CardHeader>
            <CardContent>
              <Table
                keyField="userId"
                data={data?.staffActivity || []}
                emptyMessage="No audited staff activity in the selected period."
                columns={[
                  { key: 'name', label: 'Staff Member' },
                  {
                    key: 'role',
                    label: 'Role',
                    render: (s) => <span className="capitalize">{String(s.role || '').replace(/_/g, ' ')}</span>,
                  },
                  { key: 'actions', label: 'Logged Actions' },
                  {
                    key: 'lastActionAt',
                    label: 'Last Activity',
                    render: (s) => (s.lastActionAt ? new Date(s.lastActionAt).toLocaleString() : '—'),
                  },
                ]}
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
