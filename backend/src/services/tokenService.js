import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(String(rawToken)).digest('hex');

export const generateOpaqueToken = (bytes = 48) =>
  crypto.randomBytes(bytes).toString('hex');

export const generateAccessToken = (user) =>
  jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      hotelId: user.hotelId ? String(user.hotelId) : null,
    },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn, jwtid: crypto.randomUUID() }
  );

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtAccessSecret);

export const parseDurationMs = (durationStr, fallbackMs) => {
  const match = String(durationStr || '').trim().match(/^(\d+)([smhd])$/i);
  if (!match) return fallbackMs;
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return value * multipliers[unit];
};

export const getRefreshCookieOptions = (rememberMe = false) => {
  const defaultMs = parseDurationMs(env.jwtRefreshExpiresIn, 7 * 24 * 60 * 60 * 1000);
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : defaultMs;
  const isProd = env.nodeEnv === 'production';

  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/api/v1/auth',
    maxAge,
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  };
};

export const getCsrfCookieOptions = (rememberMe = false) => {
  const defaultMs = parseDurationMs(env.jwtRefreshExpiresIn, 7 * 24 * 60 * 60 * 1000);
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : defaultMs;
  const isProd = env.nodeEnv === 'production';

  return {
    httpOnly: false,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge,
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  };
};

export const setAuthCookies = (res, rawRefreshToken, rememberMe = false) => {
  const csrfToken = generateOpaqueToken(24);
  res.cookie('refreshToken', rawRefreshToken, getRefreshCookieOptions(rememberMe));
  res.cookie('csrfToken', csrfToken, getCsrfCookieOptions(rememberMe));
  return csrfToken;
};

export const clearAuthCookies = (res) => {
  const isProd = env.nodeEnv === 'production';
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/api/v1/auth',
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  });
  res.clearCookie('csrfToken', {
    httpOnly: false,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  });
};
