import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const demoMode = process.env.DEMO_MODE === 'true';

if (nodeEnv === 'production' && demoMode) {
  throw new Error('FATAL: DEMO_MODE cannot be enabled when NODE_ENV=production.');
}

const demoDatabaseUri =
  process.env.DEMO_DATABASE_URI || 'mongodb://127.0.0.1:27017/hotelease_demo';

const rawFrontendUrl =
  process.env.FRONTEND_URL ||
  process.env.CLIENT_URL ||
  'http://localhost:5173';

const corsOrigins = (process.env.CORS_ORIGINS || rawFrontendUrl)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const DEV_ACCESS_FALLBACK = 'dev_access_secret_change_in_production_32chars';
const DEV_REFRESH_FALLBACK = 'dev_refresh_secret_change_in_production_32chars';

const jwtAccessSecret =
  process.env.JWT_ACCESS_SECRET ||
  process.env.JWT_SECRET ||
  DEV_ACCESS_FALLBACK;

const jwtRefreshSecret =
  process.env.JWT_REFRESH_SECRET ||
  DEV_REFRESH_FALLBACK;

if (nodeEnv === 'production') {
  if (!jwtAccessSecret || jwtAccessSecret === DEV_ACCESS_FALLBACK) {
    throw new Error('FATAL: JWT_ACCESS_SECRET must be set to a strong secret in production.');
  }
  if (!jwtRefreshSecret || jwtRefreshSecret === DEV_REFRESH_FALLBACK) {
    throw new Error('FATAL: JWT_REFRESH_SECRET must be set to a strong secret in production.');
  }
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  demoMode,
  demoDatabaseUri,
  mongodbUri: demoMode
    ? demoDatabaseUri
    : process.env.MONGODB_URI ||
      process.env.MONGO_URI ||
      'mongodb://127.0.0.1:27017/hotelease_hms',
  frontendUrl: corsOrigins[0] || 'http://localhost:5173',
  corsOrigins,
  cookieDomain: process.env.COOKIE_DOMAIN || undefined,
  jwtAccessSecret,
  jwtRefreshSecret,
  jwtAccessExpiresIn:
    process.env.JWT_ACCESS_EXPIRES_IN ||
    process.env.JWT_EXPIRES_IN ||
    '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'no-reply@hotelease.local',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
};
