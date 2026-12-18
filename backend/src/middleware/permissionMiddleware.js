import { ApiError, asyncHandler } from '../utils/responseHandler.js';
import { getPermissionsForRole } from '../utils/rbacSeed.js';

export const resolveUserPermissions = (user) => {
  if (!user) return [];
  const rolePerms = user.roleRef?.permissions?.length
    ? user.roleRef.permissions
    : getPermissionsForRole(user.role);
  return Array.from(new Set([...(rolePerms || []), ...(user.permissions || [])]));
};

export const requirePermission = (...requiredPermissions) =>
  asyncHandler(async (req, _res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    if (req.user.role === 'super_admin') {
      return next();
    }

    const userPermissions = resolveUserPermissions(req.user);
    const hasAll = requiredPermissions.every((perm) => userPermissions.includes(perm));
    if (!hasAll) {
      throw new ApiError(403, `Forbidden: requires permission (${requiredPermissions.join(', ')})`);
    }
    return next();
  });

export const requireRole = (...allowedRoles) =>
  asyncHandler(async (req, _res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, 'Forbidden: insufficient role access');
    }
    return next();
  });

export const requireHotelTenant = asyncHandler(async (req, _res, next) => {
  if (!req.user) throw new ApiError(401, 'Authentication required');
  if (req.user.role === 'super_admin') return next();
  if (!req.user.hotelId) {
    throw new ApiError(403, 'Forbidden: no hotel property bound to your account');
  }

  const suppliedHotelId = req.params.hotelId || req.body?.hotelId || req.query?.hotelId;
  if (suppliedHotelId && String(suppliedHotelId) !== String(req.user.hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel tenant access denied');
  }
  return next();
});
