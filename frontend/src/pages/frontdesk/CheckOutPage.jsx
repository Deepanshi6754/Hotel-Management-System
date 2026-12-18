import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { LogOut, RefreshCw } from 'lucide-react';
import { stayService } from '../../services/reservationService';
import { billingService } from '../../services/operationsService';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Table from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import CheckOutModal from '../../components/reservations/CheckOutModal';

export default function CheckOutPage() {
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [stays, setStays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStay, setSelectedStay] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadStays = async () => {
    setLoading(true);
    try {
      const res = await stayService.list({ status: 'active', limit: 100 });
      setStays(res.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load active stays');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStays();
  }, [hotel?._id]);

  const openCheckOut = async (stay) => {
    setSelectedStay(stay);
    setSelectedInvoice(null);
    try {
      const invRes = await billingService.listInvoices({ limit: 100 });
      const list = invRes.data?.data || [];
      const match = list.find(
        (inv) =>
          String(inv.reservationId?._id || inv.reservationId) ===
          String(stay.reservationId?._id || stay.reservationId)
      );
      setSelectedInvoice(match || null);
    } catch {
      setSelectedInvoice(null);
    }
  };

  const handleConfirmCheckOut = async (payload) => {
    setSubmitting(true);
    try {
      await stayService.checkOut(payload);
      toast.success('Guest checked out. Room queued for housekeeping.');
      setSelectedStay(null);
      setSelectedInvoice(null);
      loadStays();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = stays.filter((s) => {
    const q = search.toLowerCase();
    const guest = `${s.guestId?.firstName || ''} ${s.guestId?.lastName || ''}`.toLowerCase();
    return (
      !q ||
      guest.includes(q) ||
      s.roomId?.roomNumber?.toLowerCase().includes(q) ||
      s.reservationId?.reservationNumber?.toLowerCase().includes(q)
    );
  });

  const columns = [
    {
      key: 'room',
      label: 'Room',
      render: (s) => <span className="font-bold text-[#0F1E36]">Room {s.roomId?.roomNumber || '—'}</span>,
    },
    {
      key: 'guest',
      label: 'In-House Guest',
      render: (s) => (
        <div>
          <p className="font-medium text-[#0F1E36]">{s.guestId?.firstName} {s.guestId?.lastName}</p>
          <p className="text-xs text-[#64748B]">{s.guestId?.phone}</p>
        </div>
      ),
    },
    {
      key: 'booking',
      label: 'Booking #',
      render: (s) => s.reservationId?.reservationNumber || '—',
    },
    {
      key: 'checkInAt',
      label: 'Checked In',
      render: (s) => new Date(s.actualCheckInAt).toLocaleString(),
    },
    {
      key: 'status',
      label: 'Stay Status',
      render: (s) => <Badge variant="info">{s.status}</Badge>,
    },
    {
      key: 'action',
      label: 'Settle & Depart',
      render: (s) => (
        <Button
          size="sm"
          className="bg-[#0F1E36] text-white hover:bg-[#193056]"
          onClick={() => openCheckOut(s)}
        >
          <LogOut className="h-3.5 w-3.5" />
          Check Out
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Guest Check-Out & Folio Settlement"
        subtitle="Review stay charges, apply discounts, settle balances, and trigger room turnover"
        actions={
          <Button variant="outline" onClick={loadStays}>
            <RefreshCw className="h-4 w-4" />
            Refresh In-House
          </Button>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by room number, guest name, or booking code..."
        onReset={() => setSearch('')}
      />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No active in-house stays"
          description="Checked-in guests will appear here until departure and folio settlement."
        />
      ) : (
        <Table columns={columns} data={filtered} keyField="_id" />
      )}

      <CheckOutModal
        isOpen={Boolean(selectedStay)}
        onClose={() => {
          setSelectedStay(null);
          setSelectedInvoice(null);
        }}
        stay={selectedStay}
        invoice={selectedInvoice}
        currency={currency}
        onConfirm={handleConfirmCheckOut}
        loading={submitting}
      />
    </div>
  );
}
