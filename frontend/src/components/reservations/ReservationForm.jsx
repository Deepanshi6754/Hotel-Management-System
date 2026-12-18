import { useEffect, useState } from 'react';
import { reservationService } from '../../services/reservationService';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Textarea from '../common/Textarea';
import Button from '../common/Button';
import Alert from '../common/Alert';

export default function ReservationForm({
  isOpen,
  onClose,
  guests = [],
  roomTypes = [],
  initialData = null,
  onSubmit,
  saving = false,
}) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [form, setForm] = useState({
    guestId: '',
    roomTypeId: '',
    roomId: '',
    checkInDate: todayStr,
    checkOutDate: tomorrowStr,
    adults: 2,
    children: 0,
    discount: 0,
    bookingSource: 'direct',
    specialRequests: '',
  });

  const [availableRooms, setAvailableRooms] = useState([]);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [availError, setAvailError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm({
        guestId: initialData?.guestId?._id || initialData?.guestId || guests[0]?._id || '',
        roomTypeId: initialData?.roomTypeId?._id || initialData?.roomTypeId || roomTypes[0]?._id || '',
        roomId: initialData?.roomId?._id || initialData?.roomId || '',
        checkInDate: initialData?.checkInDate ? new Date(initialData.checkInDate).toISOString().slice(0, 10) : todayStr,
        checkOutDate: initialData?.checkOutDate ? new Date(initialData.checkOutDate).toISOString().slice(0, 10) : tomorrowStr,
        adults: initialData?.adults ?? 2,
        children: initialData?.children ?? 0,
        discount: initialData?.discount ?? 0,
        bookingSource: initialData?.bookingSource || 'direct',
        specialRequests: initialData?.specialRequests || '',
      });
    }
  }, [isOpen, initialData, guests, roomTypes]);

  useEffect(() => {
    if (!isOpen || !form.checkInDate || !form.checkOutDate) return;
    setCheckingAvail(true);
    setAvailError('');
    reservationService
      .checkAvailability({
        checkInDate: form.checkInDate,
        checkOutDate: form.checkOutDate,
        roomTypeId: form.roomTypeId || undefined,
        excludeReservationId: initialData?._id,
      })
      .then((res) => {
        setAvailableRooms(res.data?.availableRooms || []);
      })
      .catch((err) => {
        setAvailableRooms([]);
        setAvailError(err.message);
      })
      .finally(() => setCheckingAvail(false));
  }, [isOpen, form.checkInDate, form.checkOutDate, form.roomTypeId, initialData?._id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.({
      ...form,
      adults: Number(form.adults),
      children: Number(form.children),
      discount: Number(form.discount || 0),
      roomId: form.roomId || null,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Reservation' : 'New Reservation'} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        {availError && <Alert variant="warning">{availError}</Alert>}

        <div className="grid gap-4 sm:grid-cols-2">
          {!initialData && (
            <Select
              label="Guest"
              placeholder="Select guest"
              value={form.guestId}
              onChange={(e) => setForm({ ...form, guestId: e.target.value })}
              options={guests.map((g) => ({
                value: g._id,
                label: `${g.firstName} ${g.lastName} (${g.phone})`,
              }))}
              required
            />
          )}

          <Select
            label="Room Type"
            placeholder="Select room type"
            value={form.roomTypeId}
            onChange={(e) => setForm({ ...form, roomTypeId: e.target.value, roomId: '' })}
            options={roomTypes.map((rt) => ({
              value: rt._id,
              label: `${rt.name} (${rt.basePrice}/night)`,
            }))}
            required
          />

          <Input
            label="Check-In Date"
            type="date"
            value={form.checkInDate}
            onChange={(e) => setForm({ ...form, checkInDate: e.target.value })}
            required
          />
          <Input
            label="Check-Out Date"
            type="date"
            value={form.checkOutDate}
            onChange={(e) => setForm({ ...form, checkOutDate: e.target.value })}
            required
          />

          <Select
            label={checkingAvail ? 'Checking Available Rooms...' : `Assign Room (${availableRooms.length} available)`}
            placeholder="Auto-assign later at check-in"
            value={form.roomId}
            onChange={(e) => setForm({ ...form, roomId: e.target.value })}
            options={availableRooms.map((r) => ({
              value: r._id,
              label: `Room ${r.roomNumber} (Floor ${r.floor})`,
            }))}
          />

          <Select
            label="Booking Source"
            placeholder=""
            value={form.bookingSource}
            onChange={(e) => setForm({ ...form, bookingSource: e.target.value })}
            options={[
              { value: 'direct', label: 'Direct' },
              { value: 'website', label: 'Website' },
              { value: 'walk_in', label: 'Walk-in' },
              { value: 'ota', label: 'OTA (Booking/Expedia)' },
              { value: 'corporate', label: 'Corporate' },
              { value: 'phone', label: 'Phone' },
            ]}
          />

          <Input
            label="Adults"
            type="number"
            min="1"
            value={form.adults}
            onChange={(e) => setForm({ ...form, adults: e.target.value })}
          />
          <Input
            label="Children"
            type="number"
            min="0"
            value={form.children}
            onChange={(e) => setForm({ ...form, children: e.target.value })}
          />
          <Input
            label="Discount Amount"
            type="number"
            step="0.01"
            min="0"
            value={form.discount}
            onChange={(e) => setForm({ ...form, discount: e.target.value })}
          />
        </div>

        <Textarea
          label="Special Requests"
          value={form.specialRequests}
          onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
          placeholder="High floor, early check-in, crib..."
        />

        <div className="flex justify-end gap-2 border-t border-[#E5E2DA] pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white">
            {initialData ? 'Update Reservation' : 'Confirm Reservation'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
