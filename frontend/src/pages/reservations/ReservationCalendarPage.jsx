import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchCalendar } from '../../redux/reservationSlice';
import PageHeader from '../../components/layout/PageHeader';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ReservationCalendar from '../../components/reservations/ReservationCalendar';
import { ROUTES } from '../../constants/routes';

export default function ReservationCalendarPage() {
  const dispatch = useDispatch();
  const { calendar, loading } = useSelector((state) => state.reservations);
  const { current: hotel } = useSelector((state) => state.hotel);

  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    const endDate = new Date(new Date(startDate).getTime() + 14 * 86400000).toISOString().slice(0, 10);
    dispatch(fetchCalendar({ startDate, endDate }));
  }, [dispatch, startDate, hotel?._id]);

  const shiftDays = (delta) => {
    const d = new Date(startDate);
    d.setDate(d.getDate() + delta);
    setStartDate(d.toISOString().slice(0, 10));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link to={ROUTES.RESERVATIONS} className="inline-flex items-center gap-1 text-sm font-medium text-[#64748B] hover:text-[#0F1E36]">
          <ArrowLeft className="h-4 w-4" />
          Back to Reservations
        </Link>
      </div>

      <PageHeader
        title="Room Occupancy Tape Chart"
        subtitle="14-day room timeline showing confirmed stays, active occupancies, and open slots"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => shiftDays(-7)}>
              <ChevronLeft className="h-4 w-4" />
              Prev 7d
            </Button>
            <input
              type="date"
              aria-label="Calendar start date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-xl border border-[#DFD8CA] bg-white px-3 py-1.5 text-xs text-[#0F1E36] outline-none focus:border-[#0F1E36]"
            />
            <Button variant="outline" size="sm" onClick={() => shiftDays(7)}>
              Next 7d
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button size="sm" onClick={() => setStartDate(new Date().toISOString().slice(0, 10))}>
              <CalendarDays className="h-4 w-4" />
              Today
            </Button>
          </div>
        }
      />

      {loading && !calendar.rooms?.length ? (
        <LoadingSkeleton rows={6} />
      ) : (
        <ReservationCalendar
          startDate={startDate}
          rooms={calendar.rooms || []}
          reservations={calendar.reservations || []}
        />
      )}
    </div>
  );
}
