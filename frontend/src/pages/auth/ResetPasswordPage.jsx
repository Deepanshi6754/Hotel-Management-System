import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import FormField from '../../components/auth/FormField';
import PasswordInput from '../../components/auth/PasswordInput';
import PasswordStrength from '../../components/auth/PasswordStrength';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import { ROUTES } from '../../constants/routes';

const schema = z
  .object({
    token: z.string().trim().min(1, 'Reset token is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      token: searchParams.get('token') || '',
      password: '',
      confirmPassword: '',
    },
  });

  const passwordVal = watch('password');

  const onSubmit = async (values) => {
    setLoading(true);
    setApiError('');
    try {
      await authService.resetPassword(values);
      setDone(true);
      toast.success('Password reset successfully!');
      setTimeout(() => navigate(ROUTES.LOGIN), 1200);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1E36]">Set new password</h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Enter your reset token and choose a strong new password.
        </p>
      </div>

      {apiError && <Alert variant="danger" title="Reset failed">{apiError}</Alert>}
      {done && (
        <Alert variant="success" title="Password updated">
          Your password has been updated and active sessions have been signed out. Redirecting to login...
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField label="Reset Token" htmlFor="rp-token" error={errors.token?.message} required>
          <input
            id="rp-token"
            placeholder="Paste reset token from email"
            className="w-full rounded-xl border border-[#DFD8CA] bg-white px-3.5 py-2.5 text-sm text-[#0F1E36] outline-none focus:border-[#0F1E36] focus:ring-2 focus:ring-[#C89B3C]/20"
            {...register('token')}
          />
        </FormField>

        <PasswordInput
          label="New Password"
          placeholder="Minimum 8 characters"
          error={errors.password?.message}
          required
          {...register('password')}
        />
        <PasswordStrength password={passwordVal} />

        <PasswordInput
          label="Confirm New Password"
          placeholder="Confirm new password"
          error={errors.confirmPassword?.message}
          required
          {...register('confirmPassword')}
        />

        <Button type="submit" loading={loading} className="w-full">
          Reset Password
        </Button>
      </form>

      <p className="text-center text-xs text-[#64748B]">
        <Link to={ROUTES.LOGIN} className="font-semibold text-[#A47C25] hover:text-[#0F1E36] hover:underline">
          Return to login
        </Link>
      </p>
    </div>
  );
}
