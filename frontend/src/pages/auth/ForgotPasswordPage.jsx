import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import FormField from '../../components/auth/FormField';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import { ROUTES } from '../../constants/routes';

const schema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [lastEmail, setLastEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendReset = async (email) => {
    setLoading(true);
    try {
      await authService.forgotPassword({ email });
      setSubmitted(true);
      setLastEmail(email);
      setCooldown(60);
      toast.success('If an account exists, reset instructions were sent.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#171A1F]">Forgot password</h2>
        <p className="mt-1 text-sm text-[#777777]">
          Enter your email address and we will send a secure reset link.
        </p>
      </div>

      {submitted && (
        <Alert variant="success" title="Check your inbox">
          If an account exists for <strong>{lastEmail}</strong>, you will receive password reset instructions shortly.
        </Alert>
      )}

      <form onSubmit={handleSubmit((vals) => sendReset(vals.email))} className="space-y-4" noValidate>
        <FormField label="Business Email" htmlFor="fp-email" error={errors.email?.message} required>
          <input
            id="fp-email"
            type="email"
            placeholder="you@hotel.com"
            className="w-full rounded-lg border border-[#E5E2DA] bg-white px-3.5 py-2.5 text-sm text-[#0F1E36] outline-none focus:border-[#0F1E36] focus:ring-2 focus:ring-[#C89B3C]/25"
            {...register('email')}
          />
        </FormField>

        <Button
          type="submit"
          loading={loading}
          disabled={cooldown > 0}
          className="w-full bg-[#0F1E36] text-white hover:bg-[#193056]"
        >
          {cooldown > 0 ? `Resend available in ${cooldown}s` : submitted ? 'Resend Reset Link' : 'Send Reset Link'}
        </Button>
      </form>

      <p className="text-center text-xs text-[#64748B]">
        Remember your password?{' '}
        <Link to={ROUTES.LOGIN} className="font-semibold text-[#C89B3C] hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
