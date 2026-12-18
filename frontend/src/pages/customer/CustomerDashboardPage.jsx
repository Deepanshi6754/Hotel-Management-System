import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  CalendarCheck,
  ConciergeBell,
  CreditCard,
  Hotel,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { fetchCustomerDashboard, fetchCustomerRooms } from '../../redux/customerSlice';
import StatCard from '../../components/dashboard/StatCard';
import Card, { CardContent, CardDescription, CardHeader, CardTitle } from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import { ROUTES } from '../../constants/routes';

const ROOM_FALLBACK_IMAGES = [
  '/images/room-1.jpg',
  '/images/room-2.jpg',
  '/images/room-3.jpg',
];

export default function CustomerDashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { dashboard, rooms, loading, error } = useSelector((state) => state.customer);

  const [quickSearch, setQuickSearch] = useState('');
  const [quickGuests, setQuickGuests] = useState('2');

  useEffect(() => {
    dispatch(fetchCustomerDashboard());
    dispatch(fetchCustomerRooms({ limit: 3 }));
  }, [dispatch]);

  const stats = dashboard?.stats || {};
  const upcoming = dashboard?.upcomingReservation;
  const activeStay = dashboard?.activeStay;
  const recentBookings = dashboard?.recentBookings || [];
  const featuredRooms = (rooms || []).slice(0, 3);

  const handleQuickExplore = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickSearch.trim()) params.set('search', quickSearch.trim());
    if (quickGuests) params.set('guests', quickGuests);
    const qs = params.toString();
    navigate(qs ? `${ROUTES.CUSTOMER_ROOMS}?${qs}` : ROUTES.CUSTOMER_ROOMS);
  };

  return (
    <div className="space-y-8">
      {/* Luxury Hospitality Hero & Booking Search Bar */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E6E1D6] bg-[#0F1E36] text-white shadow-[0_18px_48px_rgba(15,30,54,0.14)]">
        <img
          src="/images/hotel-hero.jpg"
          alt="Luxury hotel property courtyard"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(15,30,54,0.92) 0%, rgba(15,30,54,0.78) 55%, rgba(15,30,54,0.45) 100%)',
          }}
        />

        <div className="relative z-10 p-6 sm:p-9 lg:p-11">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#C89B3C]/40 bg-[#C89B3C]/15 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#F1D58A] uppercase">
                <Sparkles className="h-3 w-3" />
                Curated Guest Concierge
              </p>
              <h1 className="mt-4 font-display text-2xl leading-tight font-semibold tracking-tight text-white sm:text-4xl">
                Welcome back, {user?.name || 'Guest'}
              </h1>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-base">
                Discover handpicked suites across our properties, manage upcoming reservations, and request in-stay concierge services effortlessly.
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="border-white/25 bg-white/10 text-white hover:border-[#C89B3C] hover:bg-white/20"
              onClick={() => dispatch(fetchCustomerDashboard())}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>

          {/* Inline Booking Discovery Bar */}
          <form
            onSubmit={handleQuickExplore}
            className="mt-7 grid gap-3 rounded-2xl border border-white/15 bg-white/96 p-3.5 text-[#0F1E36] shadow-xl backdrop-blur-md sm:grid-cols-12 sm:items-end sm:p-4"
          >
            <div className="sm:col-span-12 md:col-span-5">
              <label htmlFor="hero-search" className="mb-1 block text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                Destination, Hotel, or Suite Type
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                />
                <input
                  id="hero-search"
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Deluxe King, Ocean Suite, Penthouse..."
                  className="w-full rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] py-2.5 pr-3 pl-9 text-sm text-[#0F1E36] outline-none placeholder:text-[#94A3B8] focus:border-[#0F1E36] focus:bg-white"
                />
              </div>
            </div>

            <div className="sm:col-span-6 md:col-span-3">
              <label htmlFor="hero-guests" className="mb-1 block text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                Guests
              </label>
              <div className="relative">
                <Users
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                />
                <select
                  id="hero-guests"
                  value={quickGuests}
                  onChange={(e) => setQuickGuests(e.target.value)}
                  className="w-full rounded-xl border border-[#DFD8CA] bg-[#FAF8F4] py-2.5 pr-3 pl-9 text-sm text-[#0F1E36] outline-none focus:border-[#0F1E36] focus:bg-white"
                >
                  <option value="1">1 Guest</option>
                  <option value="2">2 Guests</option>
                  <option value="3">3 Guests</option>
                  <option value="4">4+ Guests</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-6 md:col-span-4">
              <Button type="submit" variant="gold" className="w-full py-2.5">
                Explore Suites
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      </section>

      {loading && !dashboard ? (
        <LoadingSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => dispatch(fetchCustomerDashboard())} />
      ) : (
        <>
          {/* Summary KPI Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Upcoming Stays"
              value={stats.upcomingBookings ?? 0}
              subtitle={upcoming ? `Next: ${new Date(upcoming.checkInDate).toLocaleDateString()}` : 'No upcoming trips'}
              icon={CalendarCheck}
            />
            <StatCard
              label="Current Stay"
              value={stats.activeStays ? 'In-House' : 'Standby'}
              subtitle={activeStay ? `Room ${activeStay.roomId?.roomNumber || '—'}` : 'Ready for next arrival'}
              icon={Hotel}
            />
            <StatCard
              label="Total Reservations"
              value={stats.totalBookings ?? 0}
              subtitle="Completed & scheduled stays"
              icon={BedDouble}
            />
            <StatCard
              label="Open Folio Balance"
              value={Number(stats.outstandingAmount || 0).toFixed(2)}
              subtitle="Across active invoices"
              icon={CreditCard}
            />
          </div>

          {/* Upcoming Reservation & Active Stay Spotlight */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#A47C25] uppercase">
                      Itinerary Spotlight
                    </p>
                    <CardTitle>Upcoming Reservation</CardTitle>
                  </div>
                  <Link
                    to={ROUTES.CUSTOMER_BOOKINGS}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1E36] hover:text-[#A47C25]"
                  >
                    All Bookings <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {!upcoming ? (
                  <div className="rounded-2xl border border-dashed border-[#DFD8CA] bg-[#FCFBF8] p-6 text-center">
                    <p className="text-sm text-[#64748B]">No upcoming reservations scheduled yet.</p>
                    <Link
                      to={ROUTES.CUSTOMER_ROOMS}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1E36] hover:text-[#A47C25]"
                    >
                      Browse curated suites <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-lg font-semibold text-[#0F1E36]">
                          {upcoming.hotelId?.hotelName}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {upcoming.reservationNumber} • {upcoming.roomTypeId?.name}
                          {upcoming.roomId?.roomNumber ? ` • Room ${upcoming.roomId.roomNumber}` : ''}
                        </p>
                      </div>
                      <StatusBadge status={upcoming.reservationStatus} />
                    </div>

                    <div className="grid gap-3 rounded-2xl border border-[#EFECE4] bg-[#FAF8F4] p-4 text-xs sm:grid-cols-3">
                      <div>
                        <p className="text-[#64748B]">Check-in</p>
                        <p className="mt-0.5 font-semibold text-[#0F1E36] tabular-nums">
                          {new Date(upcoming.checkInDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#64748B]">Check-out</p>
                        <p className="mt-0.5 font-semibold text-[#0F1E36] tabular-nums">
                          {new Date(upcoming.checkOutDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#64748B]">Party</p>
                        <p className="mt-0.5 font-semibold text-[#0F1E36] tabular-nums">
                          {upcoming.adults} Adults / {upcoming.children} Children
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusBadge status={upcoming.paymentStatus} />
                      <Link to={`/customer/bookings/${upcoming._id}`}>
                        <Button size="sm" variant="outline">
                          Manage Reservation
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#A47C25] uppercase">
                      In-House Concierge
                    </p>
                    <CardTitle>Active Stay & Services</CardTitle>
                  </div>
                  <Link
                    to={ROUTES.CUSTOMER_STAY}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1E36] hover:text-[#A47C25]"
                  >
                    Stay Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {!activeStay ? (
                  <div className="rounded-2xl border border-dashed border-[#DFD8CA] bg-[#FCFBF8] p-6 text-center">
                    <p className="text-sm text-[#64748B]">
                      You are not currently checked in to a property.
                    </p>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                      Room service requests, housekeeping & live folios unlock automatically once checked in.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-lg font-semibold text-[#0F1E36]">
                          {activeStay.hotelId?.hotelName}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Room {activeStay.roomId?.roomNumber} • {activeStay.roomTypeId?.name}
                        </p>
                      </div>
                      <StatusBadge status={activeStay.status} />
                    </div>
                    <p className="rounded-xl bg-[#FAF8F4] px-3.5 py-2.5 text-xs text-[#475569]">
                      Checked in on{' '}
                      <span className="font-semibold text-[#0F1E36]">
                        {new Date(activeStay.actualCheckInAt).toLocaleString()}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Link to={ROUTES.CUSTOMER_SERVICES}>
                        <Button size="sm">
                          <ConciergeBell className="h-3.5 w-3.5" />
                          Order Services
                        </Button>
                      </Link>
                      <Link to={ROUTES.CUSTOMER_INVOICES}>
                        <Button size="sm" variant="outline">
                          View Folio
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Signature Suites Showcase */}
          {featuredRooms.length > 0 && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A47C25] uppercase">
                    Featured Collection
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#0F1E36]">
                    Signature Rooms & Suites
                  </h2>
                </div>
                <Link
                  to={ROUTES.CUSTOMER_ROOMS}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1E36] hover:text-[#A47C25]"
                >
                  View all suites <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {featuredRooms.map((rt, idx) => {
                  const currency = rt.hotelId?.currency || 'USD';
                  const imgSrc = rt.images?.[0] || ROOM_FALLBACK_IMAGES[idx % ROOM_FALLBACK_IMAGES.length];
                  return (
                    <Link
                      key={rt._id}
                      to={`/customer/rooms/${rt._id}`}
                      className="group overflow-hidden rounded-2xl border border-[#E6E1D6] bg-white shadow-[0_2px_10px_rgba(15,30,54,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C89B3C] hover:shadow-[0_14px_32px_rgba(15,30,54,0.09)]"
                    >
                      <div className="relative h-48 overflow-hidden bg-[#0F1E36]">
                        <img
                          src={imgSrc}
                          alt={rt.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F1E36]/80 to-transparent p-4 text-white">
                          <p className="text-[10px] font-semibold tracking-widest text-[#F1D58A] uppercase">
                            {rt.hotelId?.hotelName}
                          </p>
                          <h3 className="font-display text-lg font-semibold">{rt.name}</h3>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 p-4">
                        <div className="min-w-0 text-xs text-[#64748B]">
                          {rt.hotelId?.address?.city && (
                            <p className="flex items-center gap-1 truncate">
                              <MapPin className="h-3 w-3 shrink-0 text-[#C89B3C]" />
                              {rt.hotelId.address.city}
                            </p>
                          )}
                          <p className="mt-0.5 capitalize">
                            {rt.bedCount || 1}x {rt.bedType} • {rt.maxAdults} Adults
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-display text-lg font-semibold text-[#0F1E36] tabular-nums">
                            {currency} {Number(rt.basePrice || 0).toFixed(0)}
                          </p>
                          <p className="text-[10px] text-[#64748B]">per night</p>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Recent Reservations */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Reservations</CardTitle>
              <CardDescription>Your latest stays and upcoming confirmations</CardDescription>
            </CardHeader>
            <CardContent>
              {recentBookings.length === 0 ? (
                <p className="py-4 text-sm text-[#64748B]">No reservation history available yet.</p>
              ) : (
                <div className="divide-y divide-[#EFECE4]">
                  {recentBookings.map((b) => (
                    <Link
                      key={b._id}
                      to={`/customer/bookings/${b._id}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 transition-colors hover:bg-[#FAF8F4] sm:rounded-xl sm:px-3"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0F1E36]">
                          {b.reservationNumber} — {b.hotelId?.hotelName}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {b.roomTypeId?.name} • {new Date(b.checkInDate).toLocaleDateString()} →{' '}
                          {new Date(b.checkOutDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display text-sm font-semibold text-[#0F1E36] tabular-nums">
                          {b.hotelId?.currency || 'USD'} {Number(b.totalAmount || 0).toFixed(2)}
                        </span>
                        <StatusBadge status={b.reservationStatus} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
