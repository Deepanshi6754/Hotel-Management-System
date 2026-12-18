import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import { forceUnauthenticated } from '../../redux/authSlice';
import PageHeader from '../../components/layout/PageHeader';
import PasswordInput from '../../components/auth/PasswordInput';
import PasswordStrength from '../../components/auth/PasswordStrength';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import { ROUTES } from '../../constants/routes';

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function ChangePasswordPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const newPassword = watch('newPassword');

  const onSubmit = async (values) => {
    setLoading(true);
    setApiError('');
    try {
      await authService.changePassword(values);
      dispatch(forceUnauthenticated());
      toast.success('Password changed. Please sign in with your new password.');
      navigate(ROUTES.LOGIN, { replace: true });
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <PageHeader
        title="Change Password"
        subtitle="Updating your password will sign out all active device sessions."
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border border-[#E9E7E2] bg-white p-6 shadow-xs">
        {apiError && <Alert variant="danger" title="Password update failed">{apiError}</Alert>}

        <PasswordInput
          label="Current Password"
          error={errors.currentPassword?.message}
          required
          {...register('currentPassword')}
        />
        <PasswordInput
          label="New Password"
          error={errors.newPassword?.message}
          required
          {...register('newPassword')}
        />
        <PasswordStrength password={newPassword} />
        <PasswordInput
          label="Confirm New Password"
          error={errors.confirmPassword?.message}
          required
          {...register('confirmPassword')}
        />

        <div className="flex gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => navigate(ROUTES.PROFILE)}>
            Cancel
          </Button>
          <Button type="submit" loading={loading} className="bg-[#171A1F] text-white hover:bg-[#252525]">
            Update Password
          </Button>
        </div>
      </form>
    </div>
  );
}
