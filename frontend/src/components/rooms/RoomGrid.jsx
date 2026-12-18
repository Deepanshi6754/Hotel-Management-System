import RoomStatusCard from './RoomStatusCard';

export default function RoomGrid({ rooms = [], onSelectRoom, selectedIds = [], onToggleSelect }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {rooms.map((room) => (
        <RoomStatusCard
          key={room._id}
          room={room}
          onClick={onSelectRoom}
          selected={selectedIds.includes(room._id)}
          onToggleSelect={onToggleSelect}
        />
      ))}
    </div>
  );
}
