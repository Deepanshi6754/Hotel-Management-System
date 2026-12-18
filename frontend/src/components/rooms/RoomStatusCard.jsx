import Badge from '../common/Badge';

const STATUS_STYLE = {
  available: { card: 'border-emerald-200 bg-emerald-50/60', badge: 'success', label: 'Available' },
  occupied: { card: 'border-[#0F1E36]/30 bg-[#0F1E36]/5', badge: 'info', label: 'Occupied' },
  reserved: { card: 'border-amber-200 bg-amber-50/70', badge: 'warning', label: 'Reserved' },
  cleaning: { card: 'border-sky-200 bg-sky-50/70', badge: 'info', label: 'Cleaning' },
  dirty: { card: 'border-orange-200 bg-orange-50/70', badge: 'warning', label: 'Dirty' },
  maintenance: { card: 'border-red-200 bg-red-50/70', badge: 'danger', label: 'Maintenance' },
  out_of_service: { card: 'border-slate-300 bg-slate-100', badge: 'neutral', label: 'Out of Service' },
};

export default function RoomStatusCard({ room, onClick, selected, onToggleSelect }) {
  const cfg = STATUS_STYLE[room.status] || STATUS_STYLE.available;

  return (
    <div
      className={`group relative rounded-2xl border p-4 transition hover:shadow-sm ${cfg.card} ${
        selected ? 'ring-2 ring-[#C89B3C]' : ''
      }`}
    >
      {onToggleSelect && (
        <input
          type="checkbox"
          checked={Boolean(selected)}
          onChange={(e) => {
            e.stopPropagation();
            onToggleSelect(room._id);
          }}
          className="absolute top-3.5 right-3.5 h-4 w-4 rounded border-[#E5E2DA] text-[#C89B3C]"
          aria-label={`Select room ${room.roomNumber}`}
        />
      )}

      <button type="button" onClick={() => onClick?.(room)} className="w-full text-left">
        <div className="flex items-start justify-between pr-6">
          <div>
            <p className="text-lg font-bold text-[#0F1E36]">{room.roomNumber}</p>
            <p className="text-xs text-[#64748B]">
              Floor {room.floor} • {room.roomTypeId?.name || 'Room'}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={cfg.badge}>{cfg.label}</Badge>
          <Badge variant="neutral" className="capitalize">HK: {room.housekeepingStatus}</Badge>
        </div>

        {room.currentGuest && (
          <p className="mt-2.5 truncate text-xs font-medium text-[#0F1E36]">
            Guest: {room.currentGuest.firstName} {room.currentGuest.lastName}
          </p>
        )}
      </button>
    </div>
  );
}
