import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Building2, Check, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchCurrentHotel, fetchHotels, switchHotel } from '../../redux/hotelSlice';
import { getCurrentUser } from '../../redux/authSlice';
import { fetchDashboardData } from '../../redux/dashboardSlice';
import { fetchRooms } from '../../redux/roomSlice';
import { fetchReservations } from '../../redux/reservationSlice';
import { fetchGuests } from '../../redux/guestSlice';
import { fetchNotifications } from '../../redux/notificationSlice';

export default function HotelSwitcher() {
  const dispatch = useDispatch();
  const { current, hotels = [] } = useSelector((state) => state.hotel);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!current) return null;

  const handleSwitch = async (hotel) => {
    setOpen(false);
    if (hotel._id === current._id) return;
    const res = await dispatch(switchHotel(hotel._id));
    if (switchHotel.fulfilled.match(res)) {
      await dispatch(getCurrentUser());
      await dispatch(fetchCurrentHotel());
      await dispatch(fetchHotels());
      dispatch(fetchDashboardData());
      dispatch(fetchRooms({ limit: 50 }));
      dispatch(fetchReservations({ limit: 20 }));
      dispatch(fetchGuests({ limit: 20 }));
      dispatch(fetchNotifications({ limit: 20 }));
      toast.success(`Switched to ${hotel.hotelName}`);
    } else {
      toast.error(res.payload || 'Unable to switch hotel');
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Switch active hotel property"
        className="inline-flex items-center gap-2 rounded-xl border border-[#E5E2DA] bg-[#F8F6F1] px-3 py-1.5 text-xs font-semibold text-[#0F1E36] transition hover:border-[#C89B3C]"
      >
        {current.logo ? (
          <img
            src={current.logo}
            alt={current.hotelName}
            loading="lazy"
            className="h-4 w-4 rounded object-cover"
          />
        ) : (
          <Building2 className="h-4 w-4 text-[#C89B3C]" />
        )}
        <span className="max-w-[115px] truncate sm:max-w-[200px]">{current.hotelName}</span>
        {hotels?.length > 1 && <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />}
      </button>

      {open && hotels?.length > 1 && (
        <div
          role="listbox"
          className="absolute left-0 z-40 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-[#E6E1D6] bg-white p-1.5 shadow-lg"
        >
          <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            Your Properties
          </p>
          {hotels.map((hotel) => {
            const active = hotel._id === current._id;
            return (
              <button
                key={hotel._id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSwitch(hotel)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition ${
                  active ? 'bg-[#0F1E36] text-white' : 'text-[#1E293B] hover:bg-[#F8F6F1]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {hotel.logo ? (
                    <img
                      src={hotel.logo}
                      alt={hotel.hotelName}
                      loading="lazy"
                      className="h-7 w-7 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-white/10 text-[#C89B3C]' : 'bg-[#F8F6F1] text-[#0F1E36]'
                      }`}
                    >
                      <Building2 className="h-3.5 w-3.5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{hotel.hotelName}</p>
                    <p className={`truncate text-[11px] capitalize ${active ? 'text-slate-300' : 'text-[#64748B]'}`}>
                      {hotel.address?.city ? `${hotel.address.city} • ` : ''}
                      {hotel.hotelType?.replace('_', ' ')} • {hotel.starRating}★
                    </p>
                  </div>
                </div>
                {active && <Check className="h-4 w-4 shrink-0 text-[#C89B3C]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
