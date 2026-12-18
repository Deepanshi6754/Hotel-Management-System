import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { ROUTES } from '../../constants/routes';

export default function VerifyEmail() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', otp: '' });
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authService.verifyEmail(form);
      navigate(ROUTES.LOGIN);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">Verify Email</h2>
      {message && <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{message}</div>}
      <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      <Input label="6-Digit OTP" maxLength={6} value={form.otp} onChange={(e) => setForm({ ...form, otp: e.target.value })} required />
      <Button type="submit" className="w-full">
        Verify Account
      </Button>
    </form>
  );
}
