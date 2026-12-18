import { useSelector } from 'react-redux';

export default function RoleGuard({ allowedRoles, requiredPermission, fallback = null, children }) {
  const { user } = useSelector((state) => state.auth);
  if (!user) return fallback;

  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    return fallback;
  }

  if (
    requiredPermission &&
    user.role !== 'super_admin' &&
    !(user.permissions || []).includes(requiredPermission)
  ) {
    return fallback;
  }

  return children;
}
