import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Loader from '../../components/common/Loader';
import { ROUTES } from '../../constants/routes';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') || '';
  const [token, setToken] = useState(initialToken);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(initialToken ? 'verifying' : 'idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const verifyWithToken = async (tok) => {
    setStatus('verifying');
    setErrorMessage('');
    try {
      await authService.verifyEmail({ token: tok });
      setStatus('success');
      toast.success('Email verified successfully!');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message);
    }
  };

  useEffect(() => {
    if (initialToken) {
      verifyWithToken(initialToken);
    }
  }, [initialToken]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!email) return;
    try {
      await authService.resendVerification({ email });
      setCooldown(60);
      toast.success('Verification email sent if account is eligible.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#171A1F]">Email verification</h2>
        <p className="mt-1 text-sm text-[#777777]">Verify your business email to activate full access.</p>
      </div>

      {status === 'verifying' && <Loader label="Verifying your email token..." />}

      {status === 'success' && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h3 className="mt-2 font-semibold text-emerald-900">Email Verified</h3>
          <p className="mt-1 text-xs text-emerald-800">Your email address is verified and ready to use.</p>
          <Link to={ROUTES.LOGIN} className="mt-4 inline-block">
            <Button className="bg-[#171A1F] text-white">Continue to Sign In</Button>
          </Link>
        </div>
      )}

      {status === 'error' && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
          <XCircle className="mx-auto h-8 w-8 text-red-600" />
          <p className="mt-2 text-sm font-semibold text-red-900">Verification failed</p>
          <p className="mt-1 text-xs text-red-700">{errorMessage}</p>
        </div>
      )}

      {status !== 'success' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (token.trim()) verifyWithToken(token.trim());
          }}
          className="space-y-3"
        >
          <Input
            label="Verification Token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste verification token"
          />
          <Button type="submit" className="w-full bg-[#171A1F] text-white">
            Verify Email
          </Button>
        </form>
      )}

      <form onSubmit={handleResend} className="space-y-3 border-t border-[#E9E7E2] pt-4">
        <Input
          label="Need a new verification link?"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your business email"
        />
        <Button type="submit" variant="outline" disabled={cooldown > 0} className="w-full">
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Verification Email'}
        </Button>
      </form>
    </div>
  );
}
