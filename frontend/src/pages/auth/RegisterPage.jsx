import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { clearAuthError, register, registerCustomer } from '../../redux/authSlice';
import RegisterForm from '../../components/auth/RegisterForm';
import { getPanelDashboardRoute, ROUTES } from '../../constants/routes';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getPanelDashboardRoute(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleRegister = async ({ accountType, ...values }) => {
    if (accountType === 'customer') {
      const { hotelName: _ignored, ...customerPayload } = values;
      const result = await dispatch(registerCustomer(customerPayload));
      if (registerCustomer.fulfilled.match(result)) {
        toast.success('Welcome to HotelEase! Your guest account is ready.');
        navigate(ROUTES.CUSTOMER_DASHBOARD, { replace: true });
      }
      return;
    }

    const result = await dispatch(register(values));
    if (register.fulfilled.match(result)) {
      toast.success('Hotel account created! Verify your email to unlock full access.');
      navigate(getPanelDashboardRoute(result.payload?.role || 'hotel_owner'), { replace: true });
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#0F1E36]">Create your account</h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Join HotelEase as a Guest to book stays, or register as a Hotel Owner.
        </p>
      </div>
      <RegisterForm onSubmit={handleRegister} loading={loading} apiError={error} />
    </div>
  );
}
