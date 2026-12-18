import Hotel from '../models/Hotel.js';
import User from '../models/User.js';
import { ApiError } from '../utils/responseHandler.js';
import { generateAccessToken, generateOpaqueToken } from './tokenService.js';
import { recordAudit } from './auditService.js';

const slugify = (text) =>
  String(text || 'hotel')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'hotel';

const resolveActorHotelId = (actor) => {
  if (!actor?.hotelId) {
    throw new ApiError(404, 'No hotel property associated with your account');
  }
  return actor.hotelId;
};

export const getCurrentHotel = async (actor) => {
  const hotelId = resolveActorHotelId(actor);
  const hotel = await Hotel.findById(hotelId).populate('ownerId', 'name email phone');
  if (!hotel) throw new ApiError(404, 'Hotel not found');
  return hotel;
};

export const listAccessibleHotels = async (actor) => {
  if (actor.role === 'super_admin') {
    return Hotel.find().sort('-createdAt');
  }
  const allowedIds = Array.from(
    new Set([actor.hotelId, ...(actor.hotelIds || [])].filter(Boolean).map(String))
  );
  return Hotel.find({
    $or: [{ _id: { $in: allowedIds } }, { ownerId: actor._id }],
  }).sort('-createdAt');
};

export const createAdditionalHotel = async (actor, payload) => {
  if (!['hotel_owner', 'super_admin'].includes(actor.role)) {
    throw new ApiError(403, 'Only hotel owners can register additional properties');
  }

  const uniqueSlug = `${slugify(payload.hotelName)}-${generateOpaqueToken(3)}`;
  const hotel = await Hotel.create({
    ...payload,
    slug: uniqueSlug,
    ownerId: actor._id,
    status: 'active',
  });

  await User.findByIdAndUpdate(actor._id, {
    $addToSet: { hotelIds: hotel._id },
  });

  await recordAudit({
    hotelId: hotel._id,
    actor,
    action: 'HOTEL_CREATED',
    entity: 'Hotel',
    entityId: hotel._id,
    changes: { hotelName: hotel.hotelName, hotelType: hotel.hotelType },
  });

  return hotel;
};

export const switchActiveHotel = async (actor, targetHotelId) => {
  const hotel = await Hotel.findById(targetHotelId);
  if (!hotel) throw new ApiError(404, 'Hotel not found');

  const allowedIds = (actor.hotelIds || []).map(String);
  const isAllowed =
    actor.role === 'super_admin' ||
    String(hotel.ownerId) === String(actor._id) ||
    allowedIds.includes(String(hotel._id)) ||
    String(actor.hotelId) === String(hotel._id);

  if (!isAllowed) {
    throw new ApiError(403, 'Forbidden: you do not have access to this hotel');
  }

  const updatedUser = await User.findByIdAndUpdate(
    actor._id,
    { $set: { hotelId: hotel._id }, $addToSet: { hotelIds: hotel._id } },
    { new: true }
  );

  const accessToken = generateAccessToken(updatedUser);

  await recordAudit({
    hotelId: hotel._id,
    actor,
    action: 'HOTEL_SWITCHED',
    entity: 'Hotel',
    entityId: hotel._id,
    changes: { hotelName: hotel.hotelName },
  });

  return { hotel, user: updatedUser.toJSON(), accessToken };
};

export const updateCurrentHotel = async (actor, payload) => {
  const hotelId = resolveActorHotelId(actor);
  const hotel = await Hotel.findById(hotelId);
  if (!hotel) throw new ApiError(404, 'Hotel not found');

  if (
    actor.role !== 'super_admin' &&
    String(hotel.ownerId) !== String(actor._id) &&
    !['hotel_owner', 'general_manager'].includes(actor.role)
  ) {
    throw new ApiError(403, 'Forbidden: insufficient permissions to update hotel profile');
  }

  const allowedFields = [
    'hotelName',
    'logo',
    'description',
    'email',
    'phone',
    'website',
    'address',
    'hotelType',
    'starRating',
    'checkInTime',
    'checkOutTime',
    'currency',
    'timezone',
    'taxSettings',
  ];

  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      if (field === 'address' || field === 'taxSettings') {
        hotel[field] = {
          ...(hotel[field]?.toObject?.() || hotel[field] || {}),
          ...payload[field],
        };
      } else {
        hotel[field] = payload[field];
      }
    }
  }

  if (payload.status !== undefined) {
    if (!['hotel_owner', 'super_admin'].includes(actor.role)) {
      throw new ApiError(403, 'Only the hotel owner or super admin can change hotel status');
    }
    hotel.status = payload.status;
  }

  await hotel.save();

  await recordAudit({
    hotelId: hotel._id,
    actor,
    action: 'HOTEL_UPDATED',
    entity: 'Hotel',
    entityId: hotel._id,
    changes: { updatedFields: Object.keys(payload || {}) },
  });

  return hotel;
};

export const updateHotelLogo = async (actor, logoUrl) => {
  const hotelId = resolveActorHotelId(actor);
  const hotel = await Hotel.findByIdAndUpdate(
    hotelId,
    { $set: { logo: logoUrl } },
    { new: true, runValidators: true }
  );
  if (!hotel) throw new ApiError(404, 'Hotel not found');
  return hotel;
};
