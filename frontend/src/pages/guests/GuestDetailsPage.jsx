import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Archive, ArrowLeft, CreditCard, Edit, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { fetchGuestHistory, updateGuest } from '../../redux/guestSlice';
import { guestService } from '../../services/reservationService';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Table from '../../components/common/Table';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import GuestForm from '../../components/guests/GuestForm';
import { getPanelRoute } from '../../constants/routes';

export default function GuestDetailsPage() {
  const { guestId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { currentProfile: selectedDetail, loading, saving, error } = useSelector((state) => state.guests);
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchGuestHistory(guestId));
  }, [dispatch, guestId]);

  const guest = selectedDetail?.guest;
  const reservations = selectedDetail?.reservations || [];
  const invoices = selectedDetail?.invoices || [];
  const payments = selectedDetail?.payments || [];

  const handleEdit = async (payload) => {
    const res = await dispatch(updateGuest({ id: guestId, payload }));
    if (!res.error) {
      toast.success('Guest profile updated');
      setEditOpen(false);
      dispatch(fetchGuestHistory(guestId));
    } else {
      toast.error(res.payload || 'Failed to update guest');
    }
  };

  const handleArchive = async () => {
    try {
      await guestService.archive(guestId);
      toast.success('Guest archived');
      navigate(ROUTES.GUESTS);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot archive guest');
    }
    setArchiveOpen(false);
  };

  if (loading && !guest) return <LoadingSkeleton rows={5} />;
  if (error) return <ErrorState message={error} onRetry={() => dispatch(fetchGuestHistory(guestId))} />;
  if (!guest) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link to={ROUTES.GUESTS} className="inline-flex items-center gap-1 text-sm font-medium text-[#64748B] hover:text-[#0F1E36]">
          <ArrowLeft className="h-4 w-4" />
          Back to Guests
        </Link>
      </div>

      <PageHeader
        title={`${guest.firstName} ${guest.lastName}`}
        subtitle={`${guest.totalStays || 0} stays • Lifetime Spend: ${currency} ${Number(guest.totalSpent || 0).toFixed(2)}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Edit className="h-4 w-4" />
              Edit Profile
            </Button>
            <Button variant="outline" className="text-red-600" onClick={() => setArchiveOpen(true)}>
              <Archive className="h-4 w-4" />
              Archive
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle>Contact & Identification</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="flex items-center gap-2 text-[#1E293B]">
              <Phone className="h-4 w-4 text-[#C89B3C]" />
              {guest.phone}
            </p>
            {guest.email && (
              <p className="flex items-center gap-2 text-[#1E293B]">
                <Mail className="h-4 w-4 text-[#C89B3C]" />
                {guest.email}
              </p>
            )}
            {(guest.address || guest.city || guest.country) && (
              <p className="flex items-start gap-2 text-[#64748B]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C89B3C]" />
                <span>{[guest.address, guest.city, guest.state, guest.country].filter(Boolean).join(', ')}</span>
              </p>
            )}
            {guest.idProofType && (
              <p className="flex items-center gap-2 text-[#1E293B]">
                <Shield className="h-4 w-4 text-[#0F1E36]" />
                <span className="capitalize">{guest.idProofType.replace(/_/g, ' ')}:</span>
                <span className="font-mono text-xs">{guest.idProofNumber || 'On file'}</span>
              </p>
            )}
            {guest.notes && (
              <div className="rounded-xl bg-[#F8F6F1] p-3 text-xs text-[#1E293B]">{guest.notes}</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[#E5E2DA] lg:col-span-2">
          <CardHeader>
            <CardTitle>Reservation History ({reservations.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table
              keyField="_id"
              data={reservations}
              emptyMessage="No reservations found for this guest."
              columns={[
                {
                  key: 'reservationNumber',
                  label: 'Code',
                  render: (r) => (
                    <Link to={getPanelRoute(user?.role, `/reservations/${r._id}`)} className="font-semibold text-[#0F1E36] hover:text-[#C89B3C]">
                      {r.reservationNumber}
                    </Link>
                  ),
                },
                {
                  key: 'roomTypeId',
                  label: 'Room',
                  render: (r) => `${r.roomTypeId?.name || 'Room'}${r.roomId?.roomNumber ? ` (#${r.roomId.roomNumber})` : ''}`,
                },
                {
                  key: 'dates',
                  label: 'Dates',
                  render: (r) => `${new Date(r.checkInDate).toLocaleDateString()} → ${new Date(r.checkOutDate).toLocaleDateString()}`,
                },
                {
                  key: 'reservationStatus',
                  label: 'Status',
                  render: (r) => (
                    <Badge variant={r.reservationStatus === 'checked_in' ? 'success' : r.reservationStatus === 'cancelled' ? 'danger' : 'info'}>
                      {String(r.reservationStatus || '').replace(/_/g, ' ')}
                    </Badge>
                  ),
                },
                {
                  key: 'totalAmount',
                  label: 'Total',
                  render: (r) => `${currency} ${Number(r.totalAmount || 0).toFixed(2)}`,
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle>Invoices ({invoices.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table
              keyField="_id"
              data={invoices}
              emptyMessage="No invoices generated yet."
              columns={[
                { key: 'invoiceNumber', label: 'Invoice #' },
                {
                  key: 'status',
                  label: 'Status',
                  render: (i) => <Badge variant={i.status === 'paid' ? 'success' : 'warning'}>{i.status}</Badge>,
                },
                {
                  key: 'totalAmount',
                  label: 'Total',
                  render: (i) => `${currency} ${Number(i.totalAmount || 0).toFixed(2)}`,
                },
                {
                  key: 'balanceDue',
                  label: 'Balance',
                  render: (i) => `${currency} ${Number(i.balanceDue || 0).toFixed(2)}`,
                },
              ]}
            />
          </CardContent>
        </Card>

        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#C89B3C]" />
              Payments ({payments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table
              keyField="_id"
              data={payments}
              emptyMessage="No payments recorded yet."
              columns={[
                {
                  key: 'paidAt',
                  label: 'Date',
                  render: (p) => new Date(p.paidAt || p.createdAt).toLocaleDateString(),
                },
                {
                  key: 'method',
                  label: 'Method',
                  render: (p) => <span className="capitalize">{String(p.method || '').replace(/_/g, ' ')}</span>,
                },
                {
                  key: 'amount',
                  label: 'Amount',
                  render: (p) => `${currency} ${Number(p.amount || 0).toFixed(2)}`,
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (p) => <Badge variant={p.status === 'completed' ? 'success' : 'neutral'}>{p.status}</Badge>,
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <GuestForm
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={guest}
        onSubmit={handleEdit}
        saving={saving}
      />

      <ConfirmDialog
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        onConfirm={handleArchive}
        title="Archive Guest"
        message={`Archive profile for ${guest.firstName} ${guest.lastName}?`}
        confirmLabel="Archive Guest"
      />
    </div>
  );
}
