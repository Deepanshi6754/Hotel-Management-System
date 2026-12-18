import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Archive, ArrowLeft, BedDouble, Edit, Sparkles, User, Wrench } from 'lucide-react';
import { archiveRoom, fetchRoomById, updateRoom, updateRoomStatus } from '../../redux/roomSlice';
import { fetchRoomTypes } from '../../redux/roomTypeSlice';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import RoomForm from '../../components/rooms/RoomForm';
import { getPanelRoute } from '../../constants/routes';

export default function RoomDetailsPage() {
  const { roomId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { currentRoom: room, loading, saving, error } = useSelector((state) => state.rooms);
  const { items: roomTypes } = useSelector((state) => state.roomTypes);
  const { current: hotel } = useSelector((state) => state.hotel);
  const currency = hotel?.currency || 'USD';

  const [editOpen, setEditOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchRoomById(roomId));
    dispatch(fetchRoomTypes());
  }, [dispatch, roomId]);

  const handleStatusChange = async (field, value) => {
    const res = await dispatch(updateRoomStatus({ id: roomId, payload: { [field]: value } }));
    if (!res.error) toast.success('Room status updated');
    else toast.error(res.payload || 'Update failed');
  };

  const handleEdit = async (payload) => {
    const res = await dispatch(updateRoom({ id: roomId, payload }));
    if (!res.error) {
      toast.success('Room updated');
      setEditOpen(false);
    } else {
      toast.error(res.payload || 'Update failed');
    }
  };

  const handleArchive = async () => {
    const res = await dispatch(archiveRoom(roomId));
    if (!res.error) {
      toast.success('Room archived');
      navigate(ROUTES.ROOMS);
    } else {
      toast.error(res.payload || 'Archive failed');
    }
    setArchiveOpen(false);
  };

  if (loading && !room) return <LoadingSkeleton rows={5} />;
  if (error) return <ErrorState message={error} onRetry={() => dispatch(fetchRoomById(roomId))} />;
  if (!room) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link to={ROUTES.ROOMS} className="inline-flex items-center gap-1 text-sm font-medium text-[#64748B] hover:text-[#0F1E36]">
          <ArrowLeft className="h-4 w-4" />
          Back to Rooms
        </Link>
      </div>

      <PageHeader
        title={`Room ${room.roomNumber} — Floor ${room.floor}`}
        subtitle={`${room.roomTypeId?.name || 'Standard Room'} • ${currency} ${Number(room.roomTypeId?.basePrice || 0).toFixed(2)} / night`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Edit className="h-4 w-4" />
              Edit Room
            </Button>
            <Button variant="outline" className="text-red-600" onClick={() => setArchiveOpen(true)}>
              <Archive className="h-4 w-4" />
              Archive
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BedDouble className="h-5 w-5 text-[#C89B3C]" />
              Live Status Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Operational Room Status"
              value={room.status}
              onChange={(e) => handleStatusChange('status', e.target.value)}
              placeholder=""
              options={[
                { value: 'available', label: 'Available' },
                { value: 'reserved', label: 'Reserved' },
                { value: 'occupied', label: 'Occupied' },
                { value: 'cleaning', label: 'Cleaning' },
                { value: 'dirty', label: 'Dirty' },
                { value: 'maintenance', label: 'Maintenance' },
                { value: 'out_of_service', label: 'Out of Service' },
              ]}
            />
            <Select
              label="Housekeeping Status"
              value={room.housekeepingStatus}
              onChange={(e) => handleStatusChange('housekeepingStatus', e.target.value)}
              placeholder=""
              options={[
                { value: 'clean', label: 'Clean' },
                { value: 'dirty', label: 'Dirty' },
                { value: 'in_progress', label: 'In Progress' },
                { value: 'inspected', label: 'Inspected' },
              ]}
            />
            <Select
              label="Maintenance Flag"
              value={room.maintenanceStatus || 'none'}
              onChange={(e) => handleStatusChange('maintenanceStatus', e.target.value)}
              placeholder=""
              options={[
                { value: 'none', label: 'None (Healthy)' },
                { value: 'minor', label: 'Minor Issue' },
                { value: 'critical', label: 'Critical (Out of Order)' },
              ]}
            />
          </CardContent>
        </Card>

        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#0F1E36]" />
              Specifications & Amenities
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Category</span>
              <span className="font-semibold text-[#0F1E36]">{room.roomTypeId?.name || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Capacity</span>
              <span>{room.roomTypeId?.maxAdults || 2} Adults, {room.roomTypeId?.maxChildren || 0} Children</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B]">Bed Config</span>
              <span className="capitalize">{room.roomTypeId?.bedType || 'Queen'}</span>
            </div>
            {room.notes && (
              <div className="rounded-lg bg-[#F8F6F1] p-3 text-xs text-[#1E293B]">{room.notes}</div>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(room.amenities?.length ? room.amenities : room.roomTypeId?.amenities || []).map((a) => (
                <Badge key={a} variant="neutral">{a}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#E5E2DA]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-[#C89B3C]" />
              Current Occupancy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {room.currentGuest ? (
              <div className="space-y-2 rounded-xl bg-[#F8F6F1] p-4 text-sm">
                <p className="font-bold text-[#0F1E36]">
                  {room.currentGuest.firstName} {room.currentGuest.lastName}
                </p>
                <p className="text-xs text-[#64748B]">{room.currentGuest.phone}</p>
                {room.currentReservation && (
                  <Link
                    to={getPanelRoute(user?.role, `/reservations/${room.currentReservation._id}`)}
                    className="inline-block text-xs font-semibold text-[#C89B3C] hover:underline"
                  >
                    Reservation {room.currentReservation.reservationNumber} →
                  </Link>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#E5E2DA] p-6 text-center text-sm text-[#64748B]">
                Room is currently unoccupied.
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <Button size="sm" variant="outline" className="w-full" onClick={() => navigate(getPanelRoute(user?.role, '/housekeeping'))}>
                Housekeeping
              </Button>
              <Button size="sm" variant="outline" className="w-full" onClick={() => navigate(getPanelRoute(user?.role, '/maintenance'))}>
                <Wrench className="h-3.5 w-3.5" />
                Maintenance
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <RoomForm
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={room}
        roomTypes={roomTypes}
        onSubmit={handleEdit}
        saving={saving}
      />

      <ConfirmDialog
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        onConfirm={handleArchive}
        title="Archive Room"
        message={`Archive Room ${room.roomNumber}? Historical stays and invoices will be preserved.`}
        confirmLabel="Archive Room"
      />
    </div>
  );
}
