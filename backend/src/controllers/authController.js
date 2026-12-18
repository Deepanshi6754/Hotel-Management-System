import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  registerHotelOwner,
  registerCustomer,
  loginUser,
  refreshUserSession,
  logoutSession,
  logoutAllSessions,
  listUserSessions,
  revokeUserSession,
  verifyUserEmail,
  resendVerificationEmail,
  initiatePasswordReset,
  completePasswordReset,
  changeUserPassword,
} from '../services/authService.js';
import { clearAuthCookies, setAuthCookies } from '../services/tokenService.js';

const getClientContext = (req) => ({
  userAgent: req.headers['user-agent'] || 'Web Client',
  ipAddress: req.ip || req.socket?.remoteAddress || '',
});

export const register = asyncHandler(async (req, res) => {
  const { user, hotel, accessToken, rawRefreshToken } = await registerHotelOwner(
    req.body,
    getClientContext(req)
  );
  setAuthCookies(res, rawRefreshToken, false);

  return sendResponse(
    res,
    201,
    { user, hotel, accessToken },
    'Hotel account created. Please check your email to verify your address.'
  );
});

export const registerCustomerAccount = asyncHandler(async (req, res) => {
  const { user, accessToken, rawRefreshToken } = await registerCustomer(
    req.body,
    getClientContext(req)
  );
  setAuthCookies(res, rawRefreshToken, false);

  return sendResponse(
    res,
    201,
    { user, accessToken },
    'Guest account created. Welcome to HotelEase!'
  );
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, rawRefreshToken, rememberMe } = await loginUser(
    req.body,
    getClientContext(req)
  );
  setAuthCookies(res, rawRefreshToken, rememberMe);

  return sendResponse(res, 200, { user, accessToken }, 'Login successful');
});

export const refresh = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.refreshToken;
  const { user, accessToken, rawRefreshToken, rememberMe } = await refreshUserSession(
    rawToken,
    getClientContext(req)
  );
  setAuthCookies(res, rawRefreshToken, rememberMe);

  return sendResponse(res, 200, { user, accessToken }, 'Session refreshed');
});

export const logout = asyncHandler(async (req, res) => {
  await logoutSession(req.cookies?.refreshToken);
  clearAuthCookies(res);
  return sendResponse(res, 200, null, 'Logged out successfully');
});

export const logoutAll = asyncHandler(async (req, res) => {
  await logoutAllSessions(req.user._id);
  clearAuthCookies(res);
  return sendResponse(res, 200, null, 'Logged out from all devices');
});

export const getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, req.user.toJSON(), 'Current user fetched');
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await verifyUserEmail(req.body);
  return sendResponse(res, 200, user, 'Email verified successfully');
});

export const resendVerification = asyncHandler(async (req, res) => {
  await resendVerificationEmail(req.body);
  return sendResponse(
    res,
    200,
    null,
    'If the email exists and is unverified, a verification link has been sent.'
  );
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await initiatePasswordReset(req.body);
  return sendResponse(
    res,
    200,
    null,
    'If an account exists with that email, password reset instructions have been sent.'
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  await completePasswordReset(req.body);
  clearAuthCookies(res);
  return sendResponse(res, 200, null, 'Password reset successful. Please sign in.');
});

export const changePassword = asyncHandler(async (req, res) => {
  await changeUserPassword({
    userId: req.user._id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });
  clearAuthCookies(res);
  return sendResponse(res, 200, null, 'Password changed successfully. Please sign in again.');
});

export const getSessions = asyncHandler(async (req, res) => {
  const sessions = await listUserSessions(req.user._id, req.cookies?.refreshToken);
  return sendResponse(res, 200, sessions, 'Active sessions fetched');
});

export const deleteSession = asyncHandler(async (req, res) => {
  await revokeUserSession(req.user._id, req.params.sessionId);
  return sendResponse(res, 200, null, 'Session revoked');
});
