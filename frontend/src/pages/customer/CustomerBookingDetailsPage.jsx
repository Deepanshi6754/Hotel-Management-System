import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Calendar, FileText, XCircle } from 'lucide-react';
import { customerService } from '../../services/customerService';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { ROUTES } from '../../constants/routes';

export default function CustomerBookingDetailsPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);

  const load = () => {
    setLoading(true);
    setError('');
    customerService
      .getBookingById(id)
      .then((res) => setDetail(res.data))
      .catch((err) => setError(err.message || 'Unable to load booking'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleCancel = async () => {
    try {
      await customerService.cancelBooking(id, 'Cancelled by guest');
      toast.success('Booking cancelled');
      load();
    } catch (err) {
      toast.error(err.message || 'Cancel failed');
    }
    setCancelOpen(false);
  };

  if (loading) return <LoadingSkeleton rows={5} />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!detail?.reservation) return null;

  const { reservation, stay, invoice } = detail;
  const currency = reservation.hotelId?.currency || 'USD';
  const canCancel = ['pending', 'confirmed'].includes(reservation.reservationStatus);

  return (
    <div className="space-y-6">
      <Link to={ROUTES.CUSTOMER_BOOKINGS} className="inline-flex items-center gap-1 text-sm font-medium text-[#64748B] hover:text-[#0F1E36]">
        <ArrowLeft className="h-4 w-4" />
        Back to My Bookings
      </Link>

      <PageHeader
        title={`Booking ${reservation.reservationNumber}`}
        subtitle={`${reservation.hotelId?.hotelName} • ${reservation.roomTypeId?.name}`}
        actions={
          <div className="flex gap-2">
            {invoice && (
              <Link to={ROUTES.CUSTOMER_INVOICES}>
                <Button variant="outline">
                  <FileText className="h-4 w-4" />
                  View Folio
                </Button>
              </Link>
            )}
            {canCancel && (
              <Button variant="danger" onClick={() => setCancelOpen(true)}>
                <XCircle className="h-4 w-4" />
                Cancel Booking
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#C89B3C]" />
              Reservation Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Status</span>
              <StatusBadge status={reservation.reservationStatus} />
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Check-In</span>
              <span>{new Date(reservation.checkInDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Check-Out</span>
              <span>{new Date(reservation.checkOutDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Guests</span>
              <span>{reservation.adults} Adults, {reservation.children} Children</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle>Room & Stay</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Category</span>
              <span className="font-semibold text-[#0F1E36]">{reservation.roomTypeId?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Assigned Room</span>
              <span>{reservation.roomId?.roomNumber ? `Room ${reservation.roomId.roomNumber}` : 'Assigned at check-in'}</span>
            </div>
            {stay && (
              <div className="rounded-xl bg-[#F8F6F1] p-3 text-xs">
                <p className="font-semibold text-[#0F1E36]">Stay Status: {stay.status}</p>
                <p className="mt-1 text-[#64748B]">Checked in: {new Date(stay.actualCheckInAt).toLocaleString()}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle>Payment Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Total Amount</span>
              <span className="font-bold text-[#0F1E36]">{currency} {Number(reservation.totalAmount || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Payment Status</span>
              <StatusBadge status={invoice?.paymentStatus || reservation.paymentStatus} />
            </div>
            {invoice && (
              <div className="flex justify-between border-t border-[#E5E2DA] pt-2">
                <span className="text-[#64748B]">Balance Due</span>
                <span className="font-bold text-[#C89B3C]">{currency} {Number(invoice.balanceDue || 0).toFixed(2)}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        title="Cancel Booking"
        message={`Cancel reservation ${reservation.reservationNumber}?`}
        confirmLabel="Cancel Booking"
      />
    </div>
  );
}
