import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import FormField from './FormField';
import PasswordInput from './PasswordInput';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { ROUTES } from '../../constants/routes';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

export default function LoginForm({ onSubmit, loading, apiError }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {apiError && (
        <Alert variant="danger" title="Sign in failed">
          {apiError}
        </Alert>
      )}

      <FormField label="Email Address" htmlFor="login-email" error={errors.email?.message} required>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@hotel.com"
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F1E36] placeholder:text-[#64748B]/70 outline-none transition focus:border-[#0F1E36] focus:ring-2 focus:ring-[#C89B3C]/25 ${
            errors.email ? 'border-red-500' : 'border-[#E5E2DA]'
          }`}
          {...register('email')}
        />
      </FormField>

      <PasswordInput
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        error={errors.password?.message}
        required
        {...register('password')}
      />

      <div className="flex items-center justify-between text-xs">
        <label className="inline-flex cursor-pointer items-center gap-2 text-[#0F1E36]">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-[#E5E2DA] text-[#0F1E36] focus:ring-[#C89B3C]"
            {...register('rememberMe')}
          />
          <span>Remember me for 30 days</span>
        </label>
        <Link to={ROUTES.FORGOT_PASSWORD} className="font-medium text-[#C89B3C] hover:underline">
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        loading={loading}
        className="w-full bg-[#0F1E36] py-2.5 text-white hover:bg-[#193056]"
      >
        Sign In
      </Button>

      <div className="space-y-2 border-t border-[#E5E2DA] pt-4 text-center text-xs text-[#64748B]">
        <p>
          New to HotelEase?{' '}
          <Link to={ROUTES.REGISTER} className="font-semibold text-[#C89B3C] hover:underline">
            Create an account
          </Link>
        </p>
        <p className="text-[11px]">
          By signing in you agree to our{' '}
          <Link to={ROUTES.FORGOT_PASSWORD} className="underline hover:text-[#252525]">
            Terms
          </Link>{' '}
          and{' '}
          <Link to={ROUTES.VERIFY_EMAIL} className="underline hover:text-[#252525]">
            Privacy & Verification Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
