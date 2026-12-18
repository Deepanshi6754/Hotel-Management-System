import User from '../models/User.js';
import Role from '../models/Role.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPermissionsForRole } from '../utils/rbacSeed.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { recordAudit } from './auditService.js';

export const getUserProfile = async (userId) => {
  const user = await User.findOne({ _id: userId, isDeleted: false }).populate(
    'hotelId',
    'hotelName slug status starRating currency timezone'
  );
  if (!user) throw new ApiError(404, 'User not found');
  return user.toJSON();
};

export const updateUserProfile = async (userId, { name, phone }) => {
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;

  const user = await User.findOneAndUpdate(
    { _id: userId, isDeleted: false },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!user) throw new ApiError(404, 'User not found');
  return user.toJSON();
};

export const updateUserAvatar = async (userId, avatarUrl) => {
  const user = await User.findOneAndUpdate(
    { _id: userId, isDeleted: false },
    { $set: { avatar: avatarUrl } },
    { new: true, runValidators: true }
  );
  if (!user) throw new ApiError(404, 'User not found');
  return user.toJSON();
};

export const listHotelUsers = async (actor, query = {}) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { isDeleted: false };

  if (actor.role !== 'super_admin') {
    if (!actor.hotelId) throw new ApiError(403, 'No hotel scope assigned');
    filter.hotelId = actor.hotelId;
  } else if (query.hotelId) {
    filter.hotelId = query.hotelId;
  }

  if (query.role) filter.role = query.role;
  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    items: users.map((u) => u.toJSON()),
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const createHotelStaffUser = async (actor, payload) => {
  const targetRole = payload.role;
  if (targetRole === 'super_admin' && actor.role !== 'super_admin') {
    throw new ApiError(403, 'Cannot assign Super Admin role');
  }
  if (targetRole === 'hotel_owner' && actor.role !== 'super_admin') {
    throw new ApiError(403, 'Cannot create another Hotel Owner');
  }

  const hotelId = actor.role === 'super_admin' ? payload.hotelId || actor.hotelId : actor.hotelId;
  if (!hotelId) {
    throw new ApiError(400, 'Hotel context is required to create staff users');
  }

  const normalizedEmail = String(payload.email).toLowerCase().trim();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) throw new ApiError(409, 'Email is already registered');

  const roleDoc = await Role.findOne({ slug: targetRole, hotelId: null });
  const user = await User.create({
    name: payload.name,
    email: normalizedEmail,
    phone: payload.phone || '',
    password: payload.password,
    role: targetRole,
    roleRef: roleDoc?._id || null,
    hotelId,
    hotelIds: [hotelId],
    permissions: payload.permissions?.length ? payload.permissions : getPermissionsForRole(targetRole),
    isEmailVerified: true,
    isActive: true,
  });

  await recordAudit({
    hotelId,
    actor,
    action: 'STAFF_CREATED',
    entity: 'User',
    entityId: user._id,
    changes: { name: user.name, email: user.email, role: user.role },
  });

  return user.toJSON();
};

export const updateHotelStaffUser = async (actor, targetUserId, payload) => {
  const user = await User.findOne({ _id: targetUserId, isDeleted: false });
  if (!user) throw new ApiError(404, 'Staff user not found');

  if (actor.role !== 'super_admin' && String(user.hotelId) !== String(actor.hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }
  if (payload.role) {
    if (payload.role === 'super_admin' && actor.role !== 'super_admin') {
      throw new ApiError(403, 'Cannot assign Super Admin role');
    }
    if (payload.role === 'hotel_owner' && actor.role !== 'super_admin') {
      throw new ApiError(403, 'Cannot elevate user to Hotel Owner');
    }
    user.role = payload.role;
    user.permissions = payload.permissions?.length
      ? payload.permissions
      : getPermissionsForRole(payload.role);
  }
  if (payload.name !== undefined) user.name = payload.name;
  if (payload.phone !== undefined) user.phone = payload.phone;
  if (payload.isActive !== undefined) user.isActive = payload.isActive;

  await user.save();

  await recordAudit({
    hotelId: user.hotelId,
    actor,
    action: 'STAFF_UPDATED',
    entity: 'User',
    entityId: user._id,
    changes: {
      role: payload.role,
      isActive: payload.isActive,
      name: payload.name,
    },
  });

  return user.toJSON();
};

export const getHotelUserById = async (actor, targetUserId) => {
  const user = await User.findOne({ _id: targetUserId, isDeleted: false });
  if (!user) throw new ApiError(404, 'User not found');

  if (actor.role !== 'super_admin' && String(user.hotelId) !== String(actor.hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }
  return user.toJSON();
};
