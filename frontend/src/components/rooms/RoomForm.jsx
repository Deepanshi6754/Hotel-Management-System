import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Textarea from '../common/Textarea';
import Button from '../common/Button';

const schema = z.object({
  roomNumber: z.string().trim().min(1, 'Room number is required').max(20),
  roomTypeId: z.string().min(1, 'Room type is required'),
  floor: z.string().trim().min(1, 'Floor is required'),
  status: z.enum(['available', 'occupied', 'reserved', 'cleaning', 'dirty', 'maintenance', 'out_of_service']),
  housekeepingStatus: z.enum(['clean', 'dirty', 'cleaning', 'inspected', 'ready']),
  notes: z.string().trim().max(500).optional(),
});

export default function RoomForm({ isOpen, onClose, initialData, roomTypes = [], onSubmit, saving }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      roomNumber: '',
      roomTypeId: '',
      floor: '1',
      status: 'available',
      housekeepingStatus: 'clean',
      notes: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        roomNumber: initialData?.roomNumber || '',
        roomTypeId: initialData?.roomTypeId?._id || initialData?.roomTypeId || roomTypes[0]?._id || '',
        floor: initialData?.floor || '1',
        status: initialData?.status || 'available',
        housekeepingStatus: initialData?.housekeepingStatus || 'clean',
        notes: initialData?.notes || '',
      });
    }
  }, [isOpen, initialData, roomTypes, reset]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? `Edit Room ${initialData.roomNumber}` : 'Add Hotel Room'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Room Number" placeholder="101" error={errors.roomNumber?.message} {...register('roomNumber')} />
          <Input label="Floor" placeholder="1" error={errors.floor?.message} {...register('floor')} />
          <Select
            label="Room Type"
            placeholder="Select room type"
            options={roomTypes.map((rt) => ({ value: rt._id, label: rt.name }))}
            error={errors.roomTypeId?.message}
            {...register('roomTypeId')}
          />
          <Select
            label="Room Status"
            placeholder=""
            options={[
              { value: 'available', label: 'Available' },
              { value: 'reserved', label: 'Reserved' },
              { value: 'cleaning', label: 'Cleaning' },
              { value: 'dirty', label: 'Dirty' },
              { value: 'maintenance', label: 'Maintenance' },
              { value: 'out_of_service', label: 'Out of Service' },
            ]}
            {...register('status')}
          />
          <Select
            label="Housekeeping Status"
            placeholder=""
            options={[
              { value: 'clean', label: 'Clean' },
              { value: 'dirty', label: 'Dirty' },
              { value: 'cleaning', label: 'Cleaning' },
              { value: 'inspected', label: 'Inspected' },
              { value: 'ready', label: 'Ready' },
            ]}
            {...register('housekeepingStatus')}
          />
        </div>
        <Textarea label="Notes" placeholder="Corner view, balcony..." {...register('notes')} />

        <div className="flex justify-end gap-2 border-t border-[#E5E2DA] pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white">
            {initialData ? 'Update Room' : 'Add Room'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
