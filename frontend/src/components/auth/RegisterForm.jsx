import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import FormField from './FormField';
import PasswordInput from './PasswordInput';
import PasswordStrength from './PasswordStrength';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { ROUTES } from '../../constants/routes';

const buildSchema = (isCustomer) =>
  z
    .object({
      name: z.string().trim().min(2, 'Full name must be at least 2 characters'),
      hotelName: isCustomer
        ? z.string().optional()
        : z.string().trim().min(2, 'Hotel name is required'),
      email: z.string().trim().email('Enter a valid email address'),
      phone: z.string().trim().min(6, 'Enter a valid phone number'),
      password: z.string().min(8, 'Password must be at least 8 characters'),
      confirmPassword: z.string().min(1, 'Please confirm your password'),
      acceptTerms: z.literal(true, {
        errorMap: () => ({ message: 'You must accept the Terms & Conditions' }),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    });

export default function RegisterForm({ onSubmit, loading, apiError }) {
  const [accountType, setAccountType] = useState('customer');
  const isCustomer = accountType === 'customer';

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(buildSchema(isCustomer)),
    defaultValues: {
      name: '',
      hotelName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const passwordValue = watch('password');

  const handleFormSubmit = (values) => {
    onSubmit?.({ ...values, accountType });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-3.5" noValidate>
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E5E2DA] bg-[#F8F6F1] p-1">
        <button
          type="button"
          onClick={() => setAccountType('customer')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            isCustomer ? 'bg-[#0F1E36] text-white' : 'text-[#64748B] hover:text-[#0F1E36]'
          }`}
        >
          Guest / Customer
        </button>
        <button
          type="button"
          onClick={() => setAccountType('owner')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            !isCustomer ? 'bg-[#0F1E36] text-white' : 'text-[#64748B] hover:text-[#0F1E36]'
          }`}
        >
          Hotel Owner
        </button>
      </div>

      {apiError && (
        <Alert variant="danger" title="Registration failed">
          {apiError}
        </Alert>
      )}

      <div className="grid gap-3.5 sm:grid-cols-2">
        <FormField label="Full Name" htmlFor="reg-name" error={errors.name?.message} required>
          <input
            id="reg-name"
            placeholder="Alex Morgan"
            className="w-full rounded-lg border border-[#E5E2DA] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/20"
            {...register('name')}
          />
        </FormField>

        <FormField label="Phone Number" htmlFor="reg-phone" error={errors.phone?.message} required>
          <input
            id="reg-phone"
            placeholder="+1 555 234 5678"
            className="w-full rounded-lg border border-[#E5E2DA] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/20"
            {...register('phone')}
          />
        </FormField>
      </div>

      {!isCustomer && (
        <FormField label="Hotel Name" htmlFor="reg-hotel" error={errors.hotelName?.message} required>
          <input
            id="reg-hotel"
            placeholder="The Grand Horizon Hotel"
            className="w-full rounded-lg border border-[#E5E2DA] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/20"
            {...register('hotelName')}
          />
        </FormField>
      )}

      <FormField
        label={isCustomer ? 'Email Address' : 'Business Email'}
        htmlFor="reg-email"
        error={errors.email?.message}
        required
      >
        <input
          id="reg-email"
          type="email"
          placeholder={isCustomer ? 'guest@example.com' : 'owner@grandhorizon.com'}
          className="w-full rounded-lg border border-[#E5E2DA] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#C89B3C] focus:ring-2 focus:ring-[#C89B3C]/20"
          {...register('email')}
        />
      </FormField>

      <PasswordInput
        label="Password"
        placeholder="Minimum 8 characters"
        error={errors.password?.message}
        required
        {...register('password')}
      />
      <PasswordStrength password={passwordValue} />

      <PasswordInput
        label="Confirm Password"
        placeholder="Re-enter your password"
        error={errors.confirmPassword?.message}
        required
        {...register('confirmPassword')}
      />

      <div className="space-y-1">
        <label className="flex cursor-pointer items-start gap-2 text-xs text-[#1E293B]">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-[#E5E2DA] text-[#C89B3C] focus:ring-[#C89B3C]"
            {...register('acceptTerms')}
          />
          <span>
            I accept the <span className="font-medium underline">Terms of Service</span> and{' '}
            <span className="font-medium underline">Privacy Policy</span>.
          </span>
        </label>
        {errors.acceptTerms?.message && (
          <p className="text-xs font-medium text-red-600">{errors.acceptTerms.message}</p>
        )}
      </div>

      <Button
        type="submit"
        loading={loading}
        className="w-full bg-[#0F1E36] py-2.5 text-white hover:bg-[#1a2f52]"
      >
        {isCustomer ? 'Create Guest Account' : 'Create Hotel Account'}
      </Button>

      <p className="border-t border-[#E5E2DA] pt-3 text-center text-xs text-[#64748B]">
        Already have an account?{' '}
        <Link to={ROUTES.LOGIN} className="font-semibold text-[#0F1E36] hover:text-[#C89B3C] hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
