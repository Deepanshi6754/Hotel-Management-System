import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, RefreshCw, ShieldCheck } from 'lucide-react';
import { auditService } from '../../services/operationsService';
import { userService } from '../../services/userService';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { ROLE_LABELS } from '../../constants/roles';

const ENTITY_OPTIONS = [
  { value: 'User', label: 'User / Staff' },
  { value: 'Hotel', label: 'Hotel' },
  { value: 'Room', label: 'Room' },
  { value: 'Reservation', label: 'Reservation' },
  { value: 'Stay', label: 'Stay' },
  { value: 'Payment', label: 'Payment' },
  { value: 'ServiceRequest', label: 'Service Request' },
];

const getActionVariant = (action = '') => {
  if (action.includes('CANCELLED') || action.includes('REFUNDED')) return 'danger';
  if (action.includes('CREATED') || action.includes('CHECKED_IN') || action.includes('PAYMENT_RECORDED')) return 'success';
  if (action.includes('LOGIN') || action.includes('SWITCHED')) return 'gold';
  return 'info';
};

const formatChanges = (changes) => {
  if (!changes || typeof changes !== 'object') return '—';
  const entries = Object.entries(changes).filter(([, val]) => val !== undefined && val !== null && val !== '');
  if (!entries.length) return '—';
  return entries
    .slice(0, 3)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
    .join(' • ');
};

export default function AuditLogsPage() {
  const { current: hotel } = useSelector((state) => state.hotel);

  const [logs, setLogs] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [entity, setEntity] = useState('');
  const [actorId, setActorId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    userService
      .listUsers({ limit: 100 })
      .then((res) => setStaffList(res.data?.data || []))
      .catch(() => setStaffList([]));
  }, [hotel?._id]);

  const loadLogs = async (targetPage = page) => {
    setLoading(true);
    try {
      const res = await auditService.list({
        page: targetPage,
        limit: 20,
        ...(entity ? { entity } : {}),
        ...(actorId ? { actorId } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setLogs(res.data?.data || []);
      setMeta(res.data?.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(page);
  }, [page, entity, actorId, startDate, endDate, hotel?._id]);

  const columns = [
    {
      key: 'createdAt',
      label: 'Timestamp',
      render: (row) => (
        <div className="whitespace-nowrap text-xs">
          <p className="font-medium text-[#0F1E36]">{new Date(row.createdAt).toLocaleDateString()}</p>
          <p className="text-[#64748B]">{new Date(row.createdAt).toLocaleTimeString()}</p>
        </div>
      ),
    },
    {
      key: 'actor',
      label: 'User & Role',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#0F1E36]">{row.actor?.name || 'System'}</p>
          <p className="text-xs text-[#64748B]">
            {ROLE_LABELS[row.actorRole] || row.actorRole || row.actor?.role || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (row) => <Badge variant={getActionVariant(row.action)}>{row.action}</Badge>,
    },
    {
      key: 'entity',
      label: 'Resource',
      render: (row) => (
        <div className="text-xs">
          <span className="font-semibold text-[#0F1E36]">{row.entity}</span>
          {row.entityId && <p className="font-mono text-[11px] text-[#64748B]">#{String(row.entityId).slice(-8)}</p>}
        </div>
      ),
    },
    {
      key: 'changes',
      label: 'Metadata',
      render: (row) => <span className="block max-w-xs truncate text-xs text-[#64748B]">{formatChanges(row.changes)}</span>,
    },
    {
      key: 'ipAddress',
      label: 'Source IP',
      render: (row) => <span className="font-mono text-xs text-[#64748B]">{row.ipAddress || '—'}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit & Security Logs"
        subtitle="Read-only operational & security trail scoped strictly to this hotel property"
        actions={
          <Button variant="outline" size="sm" onClick={() => loadLogs(page)}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Filter by action or ID..."
        onReset={() => {
          setSearch('');
          setEntity('');
          setActorId('');
          setStartDate('');
          setEndDate('');
          setPage(1);
          setTimeout(() => loadLogs(1), 0);
        }}
      >
        <Select
          value={actorId}
          onChange={(e) => {
            setActorId(e.target.value);
            setPage(1);
          }}
          placeholder="All Users"
          options={staffList.map((u) => ({ value: u._id, label: u.name }))}
        />
        <Select
          value={entity}
          onChange={(e) => {
            setEntity(e.target.value);
            setPage(1);
          }}
          placeholder="All Resources"
          options={ENTITY_OPTIONS}
        />
        <input
          type="date"
          aria-label="Filter from date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E5E2DA] bg-white px-2.5 py-2 text-xs text-[#0F1E36]"
        />
        <input
          type="date"
          aria-label="Filter to date"
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E5E2DA] bg-white px-2.5 py-2 text-xs text-[#0F1E36]"
        />
        <Button size="sm" className="bg-[#0F1E36] text-white" onClick={() => { setPage(1); loadLogs(1); }}>
          Apply
        </Button>
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : logs.length === 0 ? (
        <EmptyState
          title="No audit events found"
          description="Security and operational actions matching the selected filters will appear here."
          action={
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
              <ShieldCheck className="h-4 w-4 text-[#C89B3C]" />
              Audit capture active
            </div>
          }
        />
      ) : (
        <>
          <Table columns={columns} data={logs} keyField="_id" />

          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Showing page {meta.page || 1} of {meta.totalPages || 1} ({meta.total || logs.length} events)
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={(meta.page || 1) <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={(meta.page || 1) >= (meta.totalPages || 1)}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
