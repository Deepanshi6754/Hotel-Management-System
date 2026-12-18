import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { BedDouble, CheckCircle2, MapPin, Sparkles, Star, Users } from 'lucide-react';
import { fetchCustomerHotels, fetchCustomerRooms } from '../../redux/customerSlice';
import PageHeader from '../../components/layout/PageHeader';
import FilterBar from '../../components/common/FilterBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

const ROOM_FALLBACK_IMAGES = [
  '/images/room-1.jpg',
  '/images/room-2.jpg',
  '/images/room-3.jpg',
];

export default function CustomerRoomsPage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { hotels, rooms, roomsPagination, loading } = useSelector((state) => state.customer);

  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [hotelId, setHotelId] = useState(() => searchParams.get('hotelId') || '');
  const [guests, setGuests] = useState(() => searchParams.get('guests') || '');
  const [sort, setSort] = useState('price_asc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchCustomerHotels());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchCustomerRooms({
        page,
        limit: 12,
        search: search || undefined,
        hotelId: hotelId || undefined,
        guests: guests || undefined,
        sort,
      })
    );
  }, [dispatch, page, search, hotelId, guests, sort]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Curated Collection"
        title="Rooms & Signature Suites"
        subtitle="Explore handcrafted accommodations across our luxury hospitality properties"
      />

      <FilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search suites, amenities, or cities..."
        onReset={() => {
          setSearch('');
          setHotelId('');
          setGuests('');
          setSort('price_asc');
          setPage(1);
        }}
      >
        <Select
          aria-label="Filter by hotel"
          value={hotelId}
          onChange={(e) => {
            setHotelId(e.target.value);
            setPage(1);
          }}
          placeholder="All Properties"
          options={hotels.map((h) => ({ value: h._id, label: h.hotelName }))}
        />
        <Select
          aria-label="Filter by guest count"
          value={guests}
          onChange={(e) => {
            setGuests(e.target.value);
            setPage(1);
          }}
          placeholder="Any Guests"
          options={[
            { value: '1', label: '1+ Guest' },
            { value: '2', label: '2+ Guests' },
            { value: '3', label: '3+ Guests' },
            { value: '4', label: '4+ Guests' },
          ]}
        />
        <Select
          aria-label="Sort rooms"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          placeholder=""
          options={[
            { value: 'price_asc', label: 'Rate: Low to High' },
            { value: 'price_desc', label: 'Rate: High to Low' },
            { value: 'name_asc', label: 'Name: A to Z' },
          ]}
        />
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : rooms.length === 0 ? (
        <EmptyState
          icon={BedDouble}
          title="No matching rooms found"
          description="Try broadening your destination, guest count, or keyword filters."
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((rt, idx) => {
              const currency = rt.hotelId?.currency || 'USD';
              const imgSrc = rt.images?.[0] || ROOM_FALLBACK_IMAGES[idx % ROOM_FALLBACK_IMAGES.length];

              return (
                <article
                  key={rt._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6E1D6] bg-white shadow-[0_2px_10px_rgba(15,30,54,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C89B3C] hover:shadow-[0_16px_36px_rgba(15,30,54,0.09)]"
                >
                  {/* Editorial Photo Header */}
                  <div className="relative h-52 overflow-hidden bg-[#0F1E36]">
                    <img
                      src={imgSrc}
                      alt={`${rt.name} interior`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(15,30,54,0.88) 0%, rgba(15,30,54,0.22) 55%, rgba(15,30,54,0) 100%)',
                      }}
                    />

                    <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-[#0F1E36] shadow-xs backdrop-blur-xs">
                      <CheckCircle2 className="h-3 w-3 text-[#15803D]" />
                      <span className="tabular-nums">{rt.availableRoomsCount ?? 0} Open</span>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <p className="text-[10px] font-semibold tracking-[0.14em] text-[#F1D58A] uppercase">
                        {rt.hotelId?.hotelName}
                      </p>
                      <h3 className="mt-0.5 font-display text-xl font-semibold tracking-tight text-white">
                        {rt.name}
                      </h3>
                      {rt.hotelId?.address?.city && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-200">
                          <MapPin className="h-3 w-3 text-[#C89B3C]" />
                          {rt.hotelId.address.city}
                          {rt.hotelId.starRating ? (
                            <span className="ml-1 inline-flex items-center gap-0.5 text-[#F1D58A]">
                              • <Star className="h-3 w-3 fill-[#F1D58A]" /> {rt.hotelId.starRating}
                            </span>
                          ) : null}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="line-clamp-2 text-sm leading-relaxed text-[#475569]">
                        {rt.description || 'Thoughtfully appointed luxury suite with bespoke hospitality amenities.'}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#64748B]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1E36] capitalize">
                          <BedDouble className="h-3.5 w-3.5 text-[#C89B3C]" />
                          {rt.bedCount || 1}x {rt.bedType}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1E36] tabular-nums">
                          <Users className="h-3.5 w-3.5 text-[#C89B3C]" />
                          {rt.maxAdults}A / {rt.maxChildren}C
                        </span>
                        {rt.roomSize ? (
                          <span className="inline-flex items-center gap-1 text-[#64748B] tabular-nums">
                            • {rt.roomSize} sq ft
                          </span>
                        ) : null}
                      </div>

                      {rt.amenities?.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {rt.amenities.slice(0, 4).map((am) => (
                            <span
                              key={am}
                              className="rounded-lg border border-[#EFECE4] bg-[#FAF8F4] px-2 py-0.5 text-[11px] font-medium text-[#475569]"
                            >
                              {am}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#EFECE4] pt-4">
                      <div>
                        <span className="font-display text-xl font-semibold text-[#0F1E36] tabular-nums">
                          {currency} {Number(rt.basePrice || 0).toFixed(2)}
                        </span>
                        <span className="block text-[11px] text-[#64748B]">per night excl. taxes</span>
                      </div>
                      <Link to={`/customer/rooms/${rt._id}`}>
                        <Button size="sm">
                          <Sparkles className="h-3.5 w-3.5 text-[#C89B3C]" />
                          Inspect & Book
                        </Button>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            page={roomsPagination?.page || page}
            totalPages={roomsPagination?.totalPages || 1}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
