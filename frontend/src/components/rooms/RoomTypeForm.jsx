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
  name: z.string().trim().min(2, 'Room type name required').max(100),
  description: z.string().trim().max(1000).optional(),
  basePrice: z.coerce.number().min(0),
  maxAdults: z.coerce.number().int().min(1).max(20),
  maxChildren: z.coerce.number().int().min(0).max(20),
  bedType: z.enum(['single', 'double', 'queen', 'king', 'twin', 'bunk', 'suite']),
  bedCount: z.coerce.number().int().min(1).max(10),
  roomSize: z.coerce.number().min(0).optional(),
  amenitiesText: z.string().optional(),
  status: z.enum(['active', 'inactive']).default('active'),
});

export default function RoomTypeForm({ isOpen, onClose, initialData, onSubmit, saving }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      basePrice: 120,
      maxAdults: 2,
      maxChildren: 1,
      bedType: 'queen',
      bedCount: 1,
      roomSize: 320,
      amenitiesText: 'Wi-Fi, Air Conditioning, Smart TV, Minibar',
      status: 'active',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        name: initialData?.name || '',
        description: initialData?.description || '',
        basePrice: initialData?.basePrice ?? 120,
        maxAdults: initialData?.maxAdults ?? 2,
        maxChildren: initialData?.maxChildren ?? 1,
        bedType: initialData?.bedType || 'queen',
        bedCount: initialData?.bedCount ?? 1,
        roomSize: initialData?.roomSize ?? 320,
        amenitiesText: (initialData?.amenities || ['Wi-Fi', 'Air Conditioning']).join(', '),
        status: initialData?.status === 'inactive' ? 'inactive' : 'active',
      });
    }
  }, [isOpen, initialData, reset]);

  const handleSave = (values) => {
    const { amenitiesText, ...rest } = values;
    const amenities = (amenitiesText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSubmit?.({ ...rest, amenities });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? `Edit ${initialData.name}` : 'Create Room Type'}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Room Type Name" placeholder="Deluxe King Suite" error={errors.name?.message} {...register('name')} />
          <Input label="Base Nightly Rate" type="number" step="0.01" error={errors.basePrice?.message} {...register('basePrice')} />
          <Input label="Max Adults" type="number" min="1" error={errors.maxAdults?.message} {...register('maxAdults')} />
          <Input label="Max Children" type="number" min="0" error={errors.maxChildren?.message} {...register('maxChildren')} />
          <Select
            label="Bed Type"
            placeholder=""
            options={[
              { value: 'single', label: 'Single' },
              { value: 'double', label: 'Double' },
              { value: 'queen', label: 'Queen' },
              { value: 'king', label: 'King' },
              { value: 'twin', label: 'Twin' },
              { value: 'bunk', label: 'Bunk' },
              { value: 'suite', label: 'Suite' },
            ]}
            {...register('bedType')}
          />
          <Input label="Bed Count" type="number" min="1" error={errors.bedCount?.message} {...register('bedCount')} />
          <Input label="Room Size (sq ft)" type="number" min="0" {...register('roomSize')} />
          <Select
            label="Status"
            placeholder=""
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
            {...register('status')}
          />
        </div>
        <Input label="Amenities (comma-separated)" {...register('amenitiesText')} />
        <Textarea label="Description" {...register('description')} />

        <div className="flex justify-end gap-2 border-t border-[#E5E2DA] pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white">
            {initialData ? 'Save Room Type' : 'Create Room Type'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
