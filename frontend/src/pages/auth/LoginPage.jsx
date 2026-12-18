import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { clearAuthError, login } from '../../redux/authSlice';
import LoginForm from '../../components/auth/LoginForm';
import { getPanelDashboardRoute } from '../../constants/routes';
import { useEffect } from 'react';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const getDefaultTarget = (role) => getPanelDashboardRoute(role);

  useEffect(() => {
    if (isAuthenticated && user) {
      const target = location.state?.from?.pathname || getDefaultTarget(user.role);
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location]);

  const handleLogin = async (values) => {
    const result = await dispatch(login(values));
    if (login.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.name}`);
      const target = location.state?.from?.pathname || getDefaultTarget(result.payload.role);
      navigate(target, { replace: true });
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0F1E36]">Welcome back</h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Sign in to access your HotelEase guest bookings or hotel operations workspace.
        </p>
      </div>
      <LoginForm onSubmit={handleLogin} loading={loading} apiError={error} />
    </div>
  );
}
