import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Loader from './Loader';
import { getPanelDashboardRoute, ROUTES } from '../../constants/routes';

export default function ProtectedRoute({ allowedRoles, disallowedRoles = [], requiredPermission }) {
  const location = useLocation();
  const { isAuthenticated, initialized, user } = useSelector((state) => state.auth);

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F6F1]">
        <Loader label="Verifying secure session..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (disallowedRoles.includes(user.role)) {
    return <Navigate to={getPanelDashboardRoute(user.role)} replace />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={user.role === 'customer' ? ROUTES.CUSTOMER_DASHBOARD : ROUTES.UNAUTHORIZED}
        replace
      />
    );
  }

  if (
    requiredPermission &&
    user.role !== 'super_admin' &&
    !(user.permissions || []).includes(requiredPermission)
  ) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return <Outlet />;
}
