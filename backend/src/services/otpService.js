import { generateOTP } from '../utils/generateOTP.js';

export const createOTPExpiry = (minutes = 15) => {
  const code = generateOTP(6);
  const expiresAt = new Date(Date.now() + minutes * 60 * 1000);
  return { code, expiresAt };
};

export const isOTPValid = (user, candidateOtp) => {
  if (!user.otpCode || !user.otpExpiresAt) return false;
  if (new Date() > new Date(user.otpExpiresAt)) return false;
  return user.otpCode === candidateOtp;
};
