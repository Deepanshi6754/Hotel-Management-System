import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { customerService } from '../../services/customerService';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import { ROUTES } from '../../constants/routes';

const ROOM_GALLERY = ['/images/room-1.jpg', '/images/room-2.jpg', '/images/room-3.jpg'];

export default function CustomerRoomDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const todayStr = new Date().toISOString().slice(0, 10);
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [roomType, setRoomType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkInDate, setCheckInDate] = useState(todayStr);
  const [checkOutDate, setCheckOutDate] = useState(tomorrowStr);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [idProofType, setIdProofType] = useState('');
  const [idProofNumber, setIdProofNumber] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [availability, setAvailability] = useState(null);
  const [availError, setAvailError] = useState('');
  const [checking, setChecking] = useState(false);
  const [booking, setBooking] = useState(false);
  const [confirmedData, setConfirmedData] = useState(null);

  useEffect(() => {
    setLoading(true);
    customerService
      .getRoomDetails(id)
      .then((res) => setRoomType(res.data))
      .catch((err) => setError(err.message || 'Unable to load room details'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCheckAvailability = async () => {
    if (!roomType?.hotelId?._id) return;
    setChecking(true);
    setAvailError('');
    try {
      const res = await customerService.checkAvailability({
        hotelId: roomType.hotelId._id,
        roomTypeId: roomType._id,
        checkInDate,
        checkOutDate,
        adults: Number(adults),
        children: Number(children),
      });
      setAvailability(res.data);
    } catch (err) {
      setAvailability(null);
      setAvailError(err.message || 'Unavailable for selected dates');
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (roomType?.hotelId?._id) {
      handleCheckAvailability();
    }
  }, [roomType?._id, checkInDate, checkOutDate, adults, children]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!roomType?.hotelId?._id) return;
    setBooking(true);
    try {
      const res = await customerService.createBooking({
        hotelId: roomType.hotelId._id,
        roomTypeId: roomType._id,
        checkInDate,
        checkOutDate,
        adults: Number(adults),
        children: Number(children),
        idProofType,
        idProofNumber,
        specialRequests,
      });
      setConfirmedData(res.data);
      toast.success('Reservation confirmed!');
    } catch (err) {
      toast.error(err.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={6} />;
  if (error) return <ErrorState message={error} onRetry={() => navigate(ROUTES.CUSTOMER_ROOMS)} />;
  if (!roomType) return null;

  const hotel = roomType.hotelId || {};
  const currency = hotel.currency || 'USD';
  const rtAvail = availability?.roomTypes?.[0];
  const availableCount = rtAvail?.availableCount ?? 0;
  const pricing = rtAvail?.pricing;
  const primaryImg = roomType.images?.[0] || ROOM_GALLERY[0];

  if (confirmedData) {
    const resDoc = confirmedData.reservation;
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card className="border-[#CDE7D8]">
          <CardContent className="space-y-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#CDE7D8] bg-[#EEF9F2] text-[#166534]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A47C25] uppercase">
                Confirmation Issued
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#0F1E36]">
                Your Reservation is Confirmed
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Booking reference{' '}
                <strong className="font-semibold text-[#0F1E36]">{resDoc.reservationNumber}</strong>
              </p>
            </div>

            <div className="grid gap-3 rounded-2xl border border-[#EFECE4] bg-[#FAF8F4] p-4 text-left text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#64748B]">Property</p>
                <p className="font-semibold text-[#0F1E36]">{hotel.hotelName}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Room Category</p>
                <p className="font-semibold text-[#0F1E36]">{roomType.name}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Check-in / Check-out</p>
                <p className="font-medium text-[#0F1E36] tabular-nums">
                  {new Date(resDoc.checkInDate).toLocaleDateString()} →{' '}
                  {new Date(resDoc.checkOutDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Total Amount</p>
                <p className="font-display text-base font-semibold text-[#A47C25] tabular-nums">
                  {currency} {Number(resDoc.totalAmount || 0).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link to={`/customer/bookings/${resDoc._id}`}>
                <Button>View Booking Details</Button>
              </Link>
              <Link to={ROUTES.CUSTOMER_INVOICES}>
                <Button variant="outline">View & Pay Invoice</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={ROUTES.CUSTOMER_ROOMS}
          className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#64748B] transition-colors hover:text-[#0F1E36]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Rooms & Suites
        </Link>
      </div>

      <PageHeader
        eyebrow={hotel.hotelName || 'Signature Property'}
        title={roomType.name}
        subtitle={`${currency} ${Number(roomType.basePrice || 0).toFixed(2)} per night • Check-in ${hotel.checkInTime || '14:00'} / Check-out ${hotel.checkOutTime || '11:00'}`}
      />

      {/* Editorial Photo Strip */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative h-64 overflow-hidden rounded-2xl border border-[#E6E1D6] bg-[#0F1E36] md:col-span-8 md:h-80">
          <img src={primaryImg} alt={roomType.name} className="h-full w-full object-cover" />
          {hotel.starRating ? (
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#0F1E36]/85 px-3 py-1 text-xs font-semibold text-[#F1D58A] backdrop-blur-xs">
              <Star className="h-3.5 w-3.5 fill-[#C89B3C] text-[#C89B3C]" />
              {hotel.starRating}-Star Hospitality
            </div>
          ) : null}
        </div>
        <div className="hidden grid-rows-2 gap-3 md:col-span-4 md:grid md:h-80">
          <div className="overflow-hidden rounded-2xl border border-[#E6E1D6] bg-[#0F1E36]">
            <img src={roomType.images?.[1] || ROOM_GALLERY[1]} alt={`${roomType.name} lounge`} className="h-full w-full object-cover" />
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#E6E1D6] bg-[#0F1E36]">
            <img src={roomType.images?.[2] || ROOM_GALLERY[2]} alt={`${roomType.name} bath`} className="h-full w-full object-cover" />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Details Column */}
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Suite Overview</CardTitle>
              {hotel.address?.city && (
                <CardDescription className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#C89B3C]" />
                  {[hotel.address.street, hotel.address.city, hotel.address.country].filter(Boolean).join(', ')}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-5 text-sm leading-relaxed text-[#475569]">
              <p>{roomType.description || 'Comfortably appointed luxury accommodation crafted for restful stays.'}</p>

              <div className="grid gap-3 rounded-2xl border border-[#EFECE4] bg-[#FAF8F4] p-4 sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <BedDouble className="h-4.5 w-4.5 shrink-0 text-[#C89B3C]" />
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">Bedding</p>
                    <p className="font-semibold text-[#0F1E36] capitalize">
                      {roomType.bedCount || 1}x {roomType.bedType}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Users className="h-4.5 w-4.5 shrink-0 text-[#C89B3C]" />
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">Capacity</p>
                    <p className="font-semibold text-[#0F1E36] tabular-nums">
                      {roomType.maxAdults} Adults, {roomType.maxChildren} Child
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-[#C89B3C]" />
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">Confirmation</p>
                    <p className="font-semibold text-[#0F1E36]">Instant Lock</p>
                  </div>
                </div>
              </div>

              {roomType.amenities?.length > 0 && (
                <div>
                  <p className="mb-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#64748B] uppercase">
                    Included Amenities
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {roomType.amenities.map((a) => (
                      <span
                        key={a}
                        className="rounded-xl border border-[#E6E1D6] bg-[#FAF8F4] px-3 py-1 text-xs font-medium text-[#0F1E36]"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-4 border-t border-[#EFECE4] pt-4 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#C89B3C]" />
                  Check-in from {hotel.checkInTime || '14:00'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#C89B3C]" />
                  Check-out until {hotel.checkOutTime || '11:00'}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sticky Booking Panel */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <Card>
              <CardHeader>
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#A47C25] uppercase">
                      Direct Reservation
                    </p>
                    <CardTitle>Reserve This Suite</CardTitle>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-xl font-semibold text-[#0F1E36] tabular-nums">
                      {currency} {Number(roomType.basePrice || 0).toFixed(0)}
                    </span>
                    <span className="block text-[11px] text-[#64748B]">/ night</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBook} className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                      label="Check-in Date"
                      type="date"
                      min={todayStr}
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      required
                    />
                    <Input
                      label="Check-out Date"
                      type="date"
                      min={checkInDate || todayStr}
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                      label="Adults"
                      type="number"
                      min={1}
                      max={roomType.maxAdults}
                      value={adults}
                      onChange={(e) => setAdults(e.target.value)}
                      required
                    />
                    <Input
                      label="Children"
                      type="number"
                      min={0}
                      max={roomType.maxChildren}
                      value={children}
                      onChange={(e) => setChildren(e.target.value)}
                    />
                  </div>

                  {availError && <Alert variant="warning">{availError}</Alert>}

                  {availability && !availError && (
                    <div className="space-y-2 rounded-2xl border border-[#EFECE4] bg-[#FAF8F4] p-4 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#64748B]">Live Availability</span>
                        <Badge variant={availableCount > 0 ? 'success' : 'danger'}>
                          {checking ? 'Checking...' : availableCount > 0 ? `${availableCount} room(s) open` : 'Sold out'}
                        </Badge>
                      </div>
                      {pricing && (
                        <>
                          <div className="flex justify-between pt-1 text-[#475569] tabular-nums">
                            <span>
                              {currency} {Number(pricing.rate).toFixed(2)} × {availability.nights} night(s)
                            </span>
                            <span>
                              {currency} {(pricing.rate * availability.nights).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between text-[#475569] tabular-nums">
                            <span>Estimated Taxes</span>
                            <span>
                              {currency} {Number(pricing.taxes).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between border-t border-[#E6E1D6] pt-2 text-sm font-bold text-[#0F1E36] tabular-nums">
                            <span>Server Verified Total</span>
                            <span>
                              {currency} {Number(pricing.totalAmount).toFixed(2)}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Select
                      label="ID Type (Optional)"
                      value={idProofType}
                      onChange={(e) => setIdProofType(e.target.value)}
                      placeholder="Select ID"
                      options={[
                        { value: 'passport', label: 'Passport' },
                        { value: 'national_id', label: 'National ID' },
                        { value: 'driving_license', label: 'Driver License' },
                      ]}
                    />
                    <Input
                      label="ID Number"
                      value={idProofNumber}
                      onChange={(e) => setIdProofNumber(e.target.value)}
                    />
                  </div>

                  <Textarea
                    label="Special Requests"
                    rows={2}
                    placeholder="High floor, early check-in, feather pillows..."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                  />

                  <Button
                    type="submit"
                    variant="gold"
                    loading={booking}
                    disabled={Boolean(availError) || availableCount <= 0}
                    className="w-full py-2.5"
                  >
                    <Sparkles className="h-4 w-4" />
                    Confirm Reservation
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
