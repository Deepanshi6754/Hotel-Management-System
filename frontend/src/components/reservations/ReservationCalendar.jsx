import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getPanelRoute } from '../../constants/routes';

export default function ReservationCalendar({ startDate, rooms = [], reservations = [] }) {
  const { user } = useSelector((state) => state.auth);
  const baseDate = startDate ? new Date(startDate) : new Date();
  const days = Array.from({ length: 10 }).map((_, idx) => {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + idx);
    return d;
  });

  const isDateInReservation = (day, res) => {
    const dayTime = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
    const start = new Date(res.checkInDate);
    const end = new Date(res.checkOutDate);
    const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
    return dayTime >= startDay && dayTime < endDay;
  };

  const cellStyle = {
    confirmed: 'bg-[#FAF3E1] text-[#8F681B] border-[#EAD8AD] hover:bg-[#F4E7C5]',
    pending: 'bg-[#FEF8E8] text-[#9A5B13] border-[#F3DFB1]',
    checked_in: 'bg-[#EEF9F2] text-[#166534] border-[#CDE7D8] hover:bg-[#DCF3E5]',
    checked_out: 'bg-[#F8F6F1] text-[#475569] border-[#E6E1D6]',
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#E6E1D6] bg-white shadow-[0_1px_2px_rgba(15,30,54,0.03)]">
      <table className="w-full border-collapse text-left text-xs">
        <thead className="border-b border-[#E6E1D6] bg-[#FAF8F4] text-[#64748B]">
          <tr>
            <th className="sticky left-0 z-10 min-w-[140px] border-r border-[#EFECE4] bg-[#FAF8F4] px-4 py-3 text-[11px] font-semibold tracking-[0.08em] uppercase">
              Room
            </th>
            {days.map((d) => (
              <th key={d.toISOString()} className="min-w-[96px] border-l border-[#EFECE4] px-2.5 py-3 text-center">
                <div className="text-[11px] font-semibold tracking-wider text-[#0F1E36] uppercase">
                  {d.toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div className="text-[11px] text-[#64748B] tabular-nums">
                  {d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F2EFE8]">
          {rooms.map((room) => (
            <tr key={room._id} className="hover:bg-[#FCFBF8]">
              <td className="sticky left-0 z-10 border-r border-[#EFECE4] bg-white px-4 py-3 font-semibold text-[#0F1E36]">
                <div className="tabular-nums">Room {room.roomNumber}</div>
                <div className="text-[11px] font-normal text-[#64748B]">{room.roomTypeId?.name}</div>
              </td>
              {days.map((d) => {
                const match = reservations.find(
                  (r) => String(r.roomId?._id || r.roomId) === String(room._id) && isDateInReservation(d, r)
                );
                return (
                  <td key={d.toISOString()} className="border-l border-[#F2EFE8] p-1.5 text-center">
                    {match ? (
                      <Link
                        to={getPanelRoute(user?.role, `/reservations/${match._id}`)}
                        className={`block truncate rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                          cellStyle[match.reservationStatus] || 'border-[#E6E1D6] bg-[#F8F6F1] text-[#0F1E36]'
                        }`}
                        title={`${match.guestId?.firstName} ${match.guestId?.lastName} (${match.reservationNumber})`}
                      >
                        {match.guestId?.firstName || match.reservationNumber}
                      </Link>
                    ) : (
                      <span className="text-[#CBD5E1]">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
