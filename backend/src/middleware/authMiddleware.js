import User from '../models/User.js';
import { verifyAccessToken } from '../services/tokenService.js';
import { ApiError, asyncHandler } from '../utils/responseHandler.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const token =
    authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : null;

  if (!token) {
    throw new ApiError(401, 'Authentication required: missing access token');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired access token');
  }

  const user = await User.findOne({ _id: decoded.sub, isDeleted: false }).populate('roleRef');
  if (!user) {
    throw new ApiError(401, 'Authenticated user account no longer exists');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Your account is deactivated. Contact your administrator.');
  }

  req.user = user;
  next();
});

export const verifyCsrfHeader = (req, _res, next) => {
  const csrfCookie = req.cookies?.csrfToken;
  const csrfHeader = req.headers['x-csrf-token'];
  const requestedWith = req.headers['x-requested-with'];

  // Enforce double-submit CSRF token when cookie is present, or X-Requested-With fallback for initial state
  if (csrfCookie && csrfHeader && csrfCookie === csrfHeader) {
    return next();
  }
  if (!csrfCookie && requestedWith === 'XMLHttpRequest') {
    return next();
  }
  return next(new ApiError(403, 'Invalid or missing CSRF verification header'));
};
