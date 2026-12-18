import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ConciergeBell, FileText, Hotel, Phone } from 'lucide-react';
import { fetchCustomerActiveStay } from '../../redux/customerSlice';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { ROUTES } from '../../constants/routes';

export default function CustomerActiveStayPage() {
  const dispatch = useDispatch();
  const { activeStay, loading } = useSelector((state) => state.customer);

  useEffect(() => {
    dispatch(fetchCustomerActiveStay());
  }, [dispatch]);

  if (loading && !activeStay) return <LoadingSkeleton rows={4} />;

  const stay = activeStay?.stay;
  const invoice = activeStay?.invoice;
  const requests = activeStay?.serviceRequests || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Active In-House Stay"
        subtitle="View your assigned room, check-out schedule, current folio balance, and in-room services"
      />

      {!stay ? (
        <EmptyState
          title="No active checked-in stay"
          description="Once front-desk staff checks you in for an upcoming reservation, your live stay details will appear here."
          action={
            <Link to={ROUTES.CUSTOMER_BOOKINGS}>
              <Button variant="primary">View My Bookings</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-[#E5E2DA] lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Hotel className="h-5 w-5 text-[#C89B3C]" />
                {stay.hotelId?.hotelName} — Room {stay.roomId?.roomNumber}
              </CardTitle>
              <StatusBadge status={stay.status} />
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid gap-3 rounded-xl bg-[#F8F6F1] p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#64748B]">Room Category</p>
                  <p className="font-semibold text-[#0F1E36]">{stay.roomTypeId?.name} (Floor {stay.roomId?.floor})</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Booking Reference</p>
                  <p className="font-semibold text-[#0F1E36]">{stay.reservationId?.reservationNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Checked In At</p>
                  <p className="font-medium text-[#0F1E36]">{new Date(stay.actualCheckInAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Scheduled Check-Out</p>
                  <p className="font-medium text-[#0F1E36]">
                    {new Date(stay.reservationId?.checkOutDate).toLocaleDateString()} ({stay.hotelId?.checkOutTime || '11:00'})
                  </p>
                </div>
              </div>

              {stay.hotelId?.phone && (
                <p className="flex items-center gap-2 text-xs text-[#64748B]">
                  <Phone className="h-4 w-4 text-[#C89B3C]" />
                  Front Desk Contact: <strong className="text-[#0F1E36]">{stay.hotelId.phone}</strong>
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <Link to={ROUTES.CUSTOMER_SERVICES}>
                  <Button variant="primary" size="sm">
                    <ConciergeBell className="h-4 w-4" />
                    Request Room Service
                  </Button>
                </Link>
                <Link to={ROUTES.CUSTOMER_INVOICES}>
                  <Button variant="outline" size="sm">
                    <FileText className="h-4 w-4" />
                    View Current Folio
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Folio & Service Requests</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {invoice && (
                <div className="rounded-2xl border border-[#EFECE4] bg-[#FAF8F4] p-4">
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Total Folio</span>
                    <span className="font-display font-semibold text-[#0F1E36] tabular-nums">
                      {stay.hotelId?.currency || 'USD'} {Number(invoice.totalAmount || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex justify-between">
                    <span className="text-[#64748B]">Balance Due</span>
                    <span className="font-display font-semibold text-[#A47C25] tabular-nums">
                      {stay.hotelId?.currency || 'USD'} {Number(invoice.balanceDue || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#64748B] uppercase">
                Recent Service Requests ({requests.length})
              </p>
              {requests.length === 0 ? (
                <p className="text-xs text-[#64748B]">No service requests submitted during this stay.</p>
              ) : (
                requests.slice(0, 4).map((req) => (
                  <div key={req._id} className="flex items-center justify-between rounded-lg border border-[#E5E2DA] px-3 py-2 text-xs">
                    <span className="font-medium text-[#0F1E36]">{req.serviceName} (x{req.quantity})</span>
                    <StatusBadge status={req.status} />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
