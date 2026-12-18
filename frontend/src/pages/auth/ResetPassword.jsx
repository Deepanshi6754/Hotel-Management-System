import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { ROUTES } from '../../constants/routes';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ token: '', password: '' });
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authService.resetPassword(form);
      navigate(ROUTES.LOGIN);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-900">Reset Password</h2>
      {message && <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{message}</div>}
      <Input label="Reset Token" value={form.token} onChange={(e) => setForm({ ...form, token: e.target.value })} required />
      <Input label="New Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      <Button type="submit" className="w-full">
        Update Password
      </Button>
    </form>
  );
}
