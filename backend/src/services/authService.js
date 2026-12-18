import User from '../models/User.js';
import Hotel from '../models/Hotel.js';
import Role from '../models/Role.js';
import Session from '../models/Session.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPermissionsForRole } from '../utils/rbacSeed.js';
import { runWithTransaction } from '../utils/transactionHelper.js';
import {
  generateAccessToken,
  generateOpaqueToken,
  hashToken,
  parseDurationMs,
} from './tokenService.js';
import { sendPasswordResetEmail, sendVerificationEmail } from './emailService.js';
import { env } from '../config/env.js';
import { recordAudit } from './auditService.js';

const slugify = (text) =>
  String(text || 'hotel')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'hotel';

const createSessionForUser = async ({ user, userAgent, ipAddress, rememberMe = false, dbSession = null }) => {
  const rawRefreshToken = generateOpaqueToken(48);
  const refreshTokenHash = hashToken(rawRefreshToken);
  const ttlMs = rememberMe
    ? 30 * 24 * 60 * 60 * 1000
    : parseDurationMs(env.jwtRefreshExpiresIn, 7 * 24 * 60 * 60 * 1000);

  const payload = {
    userId: user._id,
    refreshTokenHash,
    userAgent: userAgent || 'Web Client',
    ipAddress: ipAddress || '',
    rememberMe: Boolean(rememberMe),
    expiresAt: new Date(Date.now() + ttlMs),
  };

  if (dbSession) {
    await Session.create([payload], { session: dbSession });
  } else {
    await Session.create(payload);
  }

  return rawRefreshToken;
};

export const registerHotelOwner = async (
  { name, email, phone, password, hotelName },
  context = {}
) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const ownerRoleDoc = await Role.findOne({ slug: 'hotel_owner', hotelId: null });
  const rawVerifyToken = generateOpaqueToken(32);
  const verifyTokenHash = hashToken(rawVerifyToken);
  const verifyExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const created = await runWithTransaction(async (dbSession) => {
    const opts = dbSession ? { session: dbSession } : undefined;
    let createdUser = null;
    let createdHotel = null;

    try {
      const [user] = await User.create(
        [
          {
            name,
            email: normalizedEmail,
            phone: phone || '',
            password,
            role: 'hotel_owner',
            roleRef: ownerRoleDoc?._id || null,
            permissions: getPermissionsForRole('hotel_owner'),
            emailVerificationTokenHash: verifyTokenHash,
            emailVerificationExpiresAt: verifyExpiresAt,
            isEmailVerified: false,
            isActive: true,
            lastLogin: new Date(),
          },
        ],
        opts
      );
      createdUser = user;

      const uniqueSlug = `${slugify(hotelName)}-${generateOpaqueToken(3)}`;
      const [hotel] = await Hotel.create(
        [
          {
            hotelName,
            slug: uniqueSlug,
            ownerId: user._id,
            email: normalizedEmail,
            phone: phone || '',
            status: 'active',
          },
        ],
        opts
      );
      createdHotel = hotel;

      user.hotelId = hotel._id;
      user.hotelIds = [hotel._id];
      await user.save(opts);

      const rawRefreshToken = await createSessionForUser({
        user,
        userAgent: context.userAgent,
        ipAddress: context.ipAddress,
        rememberMe: false,
        dbSession,
      });

      return { user, hotel, rawRefreshToken };
    } catch (err) {
      if (!dbSession) {
        if (createdHotel) await Hotel.deleteOne({ _id: createdHotel._id }).catch(() => {});
        if (createdUser) await User.deleteOne({ _id: createdUser._id }).catch(() => {});
      }
      throw err;
    }
  });

  await sendVerificationEmail({
    email: created.user.email,
    name: created.user.name,
    token: rawVerifyToken,
  });

  const accessToken = generateAccessToken(created.user);

  return {
    user: created.user.toJSON(),
    hotel: created.hotel,
    accessToken,
    rawRefreshToken: created.rawRefreshToken,
  };
};

export const registerCustomer = async (
  { name, email, phone, password },
  context = {}
) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const customerRoleDoc = await Role.findOne({ slug: 'customer', hotelId: null });
  const rawVerifyToken = generateOpaqueToken(32);
  const verifyTokenHash = hashToken(rawVerifyToken);
  const verifyExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const user = await User.create({
    name,
    email: normalizedEmail,
    phone: phone || '',
    password,
    role: 'customer',
    roleRef: customerRoleDoc?._id || null,
    hotelId: null,
    hotelIds: [],
    permissions: getPermissionsForRole('customer'),
    emailVerificationTokenHash: verifyTokenHash,
    emailVerificationExpiresAt: verifyExpiresAt,
    isEmailVerified: false,
    isActive: true,
    lastLogin: new Date(),
  });

  const rawRefreshToken = await createSessionForUser({
    user,
    userAgent: context.userAgent,
    ipAddress: context.ipAddress,
    rememberMe: false,
  });

  await sendVerificationEmail({
    email: user.email,
    name: user.name,
    token: rawVerifyToken,
  });

  const accessToken = generateAccessToken(user);

  return {
    user: user.toJSON(),
    accessToken,
    rawRefreshToken,
  };
};

export const loginUser = async ({ email, password, rememberMe = false }, context = {}) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail, isDeleted: false }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact your administrator.');
  }

  user.lastLogin = new Date();
  await user.save();

  const rawRefreshToken = await createSessionForUser({
    user,
    userAgent: context.userAgent,
    ipAddress: context.ipAddress,
    rememberMe,
  });

  const accessToken = generateAccessToken(user);

  await recordAudit({
    hotelId: user.hotelId || null,
    actor: user,
    action: 'USER_LOGIN',
    entity: 'User',
    entityId: user._id,
    changes: { role: user.role, rememberMe: Boolean(rememberMe) },
    ipAddress: context.ipAddress || '',
  });

  return {
    user: user.toJSON(),
    accessToken,
    rawRefreshToken,
    rememberMe: Boolean(rememberMe),
  };
};

export const refreshUserSession = async (rawRefreshToken, context = {}) => {
  if (!rawRefreshToken) {
    throw new ApiError(401, 'Refresh token missing');
  }

  const tokenHash = hashToken(rawRefreshToken);
  const existingSession = await Session.findOne({ refreshTokenHash: tokenHash });

  if (!existingSession) {
    throw new ApiError(401, 'Invalid refresh session');
  }

  if (existingSession.revokedAt) {
    await Session.updateMany(
      { userId: existingSession.userId, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    throw new ApiError(401, 'Refresh token reuse detected. All sessions revoked.');
  }

  if (existingSession.expiresAt <= new Date()) {
    existingSession.revokedAt = new Date();
    await existingSession.save();
    throw new ApiError(401, 'Session expired. Please sign in again.');
  }

  const user = await User.findOne({ _id: existingSession.userId, isDeleted: false });
  if (!user || !user.isActive) {
    throw new ApiError(401, 'User account is inactive or unavailable');
  }

  const newRawRefreshToken = generateOpaqueToken(48);
  const newRefreshTokenHash = hashToken(newRawRefreshToken);
  const ttlMs = existingSession.rememberMe
    ? 30 * 24 * 60 * 60 * 1000
    : parseDurationMs(env.jwtRefreshExpiresIn, 7 * 24 * 60 * 60 * 1000);

  existingSession.revokedAt = new Date();
  existingSession.replacedByTokenHash = newRefreshTokenHash;
  existingSession.lastUsedAt = new Date();
  await existingSession.save();

  await Session.create({
    userId: user._id,
    refreshTokenHash: newRefreshTokenHash,
    userAgent: context.userAgent || existingSession.userAgent,
    ipAddress: context.ipAddress || existingSession.ipAddress,
    rememberMe: existingSession.rememberMe,
    expiresAt: new Date(Date.now() + ttlMs),
  });

  const accessToken = generateAccessToken(user);

  return {
    user: user.toJSON(),
    accessToken,
    rawRefreshToken: newRawRefreshToken,
    rememberMe: existingSession.rememberMe,
  };
};

export const logoutSession = async (rawRefreshToken) => {
  if (!rawRefreshToken) return;
  const tokenHash = hashToken(rawRefreshToken);
  await Session.updateOne(
    { refreshTokenHash: tokenHash, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};

export const logoutAllSessions = async (userId) => {
  await Session.updateMany(
    { userId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};

export const listUserSessions = async (userId, currentRawRefreshToken) => {
  const currentHash = currentRawRefreshToken ? hashToken(currentRawRefreshToken) : null;
  const sessions = await Session.find({
    userId,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort('-lastUsedAt')
    .lean();

  return sessions.map((s) => ({
    id: String(s._id),
    userAgent: s.userAgent,
    ipAddress: s.ipAddress,
    rememberMe: s.rememberMe,
    lastUsedAt: s.lastUsedAt,
    createdAt: s.createdAt,
    expiresAt: s.expiresAt,
    isCurrent: currentHash ? s.refreshTokenHash === currentHash : false,
  }));
};

export const revokeUserSession = async (userId, sessionId) => {
  const session = await Session.findOneAndUpdate(
    { _id: sessionId, userId, revokedAt: null },
    { $set: { revokedAt: new Date() } },
    { new: true }
  );
  if (!session) {
    throw new ApiError(404, 'Active session not found');
  }
  return session;
};

export const verifyUserEmail = async ({ token }) => {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: { $gt: new Date() },
    isDeleted: false,
  }).select('+emailVerificationTokenHash +emailVerificationExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired email verification token');
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpiresAt = undefined;
  await user.save();

  return user.toJSON();
};

export const resendVerificationEmail = async ({ email }) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail, isDeleted: false });
  if (!user || user.isEmailVerified) return;

  const rawToken = generateOpaqueToken(32);
  user.emailVerificationTokenHash = hashToken(rawToken);
  user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  await sendVerificationEmail({
    email: user.email,
    name: user.name,
    token: rawToken,
  });
};

export const initiatePasswordReset = async ({ email }) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail, isDeleted: false });
  if (!user) return;

  const rawResetToken = generateOpaqueToken(32);
  user.passwordResetTokenHash = hashToken(rawResetToken);
  user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  await sendPasswordResetEmail({
    email: user.email,
    name: user.name,
    token: rawResetToken,
  });
};

export const completePasswordReset = async ({ token, password }) => {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
    isDeleted: false,
  }).select('+passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset token');
  }

  user.password = password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();

  await logoutAllSessions(user._id);
};

export const changeUserPassword = async ({ userId, currentPassword, newPassword }) => {
  const user = await User.findOne({ _id: userId, isDeleted: false }).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  const valid = await user.comparePassword(currentPassword);
  if (!valid) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  await logoutAllSessions(user._id);
};
