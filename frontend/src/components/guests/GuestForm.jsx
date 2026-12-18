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
  firstName: z.string().trim().min(1, 'First name required'),
  lastName: z.string().trim().min(1, 'Last name required'),
  phone: z.string().trim().min(6, 'Phone required'),
  email: z.string().trim().email('Invalid email').or(z.literal('')),
  nationality: z.string().trim().optional(),
  city: z.string().trim().optional(),
  country: z.string().trim().optional(),
  idProofType: z.enum(['', 'passport', 'national_id', 'drivers_license', 'other']),
  idProofNumber: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export default function GuestForm({ isOpen, onClose, initialData, onSubmit, saving }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      nationality: '',
      city: '',
      country: '',
      idProofType: '',
      idProofNumber: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        firstName: initialData?.firstName || '',
        lastName: initialData?.lastName || '',
        phone: initialData?.phone || '',
        email: initialData?.email || '',
        nationality: initialData?.nationality || '',
        city: initialData?.city || '',
        country: initialData?.country || '',
        idProofType: initialData?.idProofType || '',
        idProofNumber: initialData?.idProofNumber || '',
        notes: initialData?.notes || '',
      });
    }
  }, [isOpen, initialData, reset]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Guest Profile' : 'Add Guest Profile'} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="First Name" error={errors.firstName?.message} {...register('firstName')} />
          <Input label="Last Name" error={errors.lastName?.message} {...register('lastName')} />
          <Input label="Phone Number" error={errors.phone?.message} {...register('phone')} />
          <Input label="Email Address" type="email" error={errors.email?.message} {...register('email')} />
          <Input label="Nationality" {...register('nationality')} />
          <Input label="City" {...register('city')} />
          <Input label="Country" {...register('country')} />
          <Select
            label="ID Proof Type"
            placeholder="None selected"
            options={[
              { value: 'passport', label: 'Passport' },
              { value: 'national_id', label: 'National ID' },
              { value: 'drivers_license', label: 'Driver License' },
              { value: 'other', label: 'Other' },
            ]}
            {...register('idProofType')}
          />
          <div className="sm:col-span-2">
            <Input label="ID Proof Number" {...register('idProofNumber')} />
          </div>
        </div>
        <Textarea label="Preferences / Notes" {...register('notes')} />

        <div className="flex justify-end gap-2 border-t border-[#E5E2DA] pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} className="bg-[#0F1E36] text-white">
            {initialData ? 'Save Guest' : 'Create Guest'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
