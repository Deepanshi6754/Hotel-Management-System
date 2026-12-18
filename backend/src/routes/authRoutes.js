import { Router } from 'express';
import {
  register,
  registerCustomerAccount,
  login,
  refresh,
  logout,
  logoutAll,
  getMe,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  changePassword,
  getSessions,
  deleteSession,
} from '../controllers/authController.js';
import { protect, verifyCsrfHeader } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { authLimiter, sensitiveEmailLimiter } from '../middleware/rateLimitMiddleware.js';
import {
  registerSchema,
  registerCustomerSchema,
  loginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from '../validations/authValidation.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/register-customer', authLimiter, validate(registerCustomerSchema), registerCustomerAccount);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', verifyCsrfHeader, refresh);
router.post('/logout', verifyCsrfHeader, logout);
router.post('/logout-all', protect, verifyCsrfHeader, logoutAll);
router.get('/me', protect, getMe);

router.post('/forgot-password', sensitiveEmailLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), resetPassword);
router.post('/change-password', protect, validate(changePasswordSchema), changePassword);

router.post('/verify-email', validate(verifyEmailSchema), verifyEmail);
router.post('/resend-verification', sensitiveEmailLimiter, validate(resendVerificationSchema), resendVerification);

router.get('/sessions', protect, getSessions);
router.delete('/sessions/:sessionId', protect, deleteSession);

export default router;
