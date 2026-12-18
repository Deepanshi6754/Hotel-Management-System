import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { ROUTES } from '../../constants/routes';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword({ email });
      setStatus('Reset instructions sent if the email exists.');
    } catch (err) {
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="font-display text-lg font-semibold text-[#0F1E36]">Forgot Password</h2>
      {status && <div className="rounded-xl bg-[#F8F6F1] p-3 text-xs text-[#475569]">{status}</div>}
      <Input label="Account Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <Button type="submit" loading={loading} className="w-full">
        Send Reset Link
      </Button>
      <div className="text-center text-xs">
        <Link to={ROUTES.LOGIN} className="font-semibold text-[#A47C25] hover:text-[#0F1E36] hover:underline">
          Back to login
        </Link>
      </div>
    </form>
  );
}
