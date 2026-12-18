import RoomType from '../models/RoomType.js';
import Room from '../models/Room.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'room-type';

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

export const listRoomTypes = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId };

  if (query.status && query.status !== 'all') filter.status = query.status;
  else if (!query.includeArchived) filter.status = { $ne: 'archived' };

  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { bedType: regex }];
  }

  const allowedSorts = ['name', '-name', 'basePrice', '-basePrice', 'createdAt', '-createdAt'];
  const sort = allowedSorts.includes(query.sort) ? query.sort : 'basePrice';

  const [items, total, roomCounts] = await Promise.all([
    RoomType.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    RoomType.countDocuments(filter),
    Room.aggregate([
      { $match: { hotelId, isArchived: false } },
      { $group: { _id: '$roomTypeId', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(roomCounts.map((r) => [String(r._id), r.count]));
  return {
    items: items.map((rt) => ({ ...rt, roomCount: countMap.get(String(rt._id)) || 0 })),
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getRoomTypeById = async (actor, id) => {
  const hotelId = ensureHotelId(actor);
  const rt = await RoomType.findById(id);
  if (!rt) throw new ApiError(404, 'Room type not found');
  if (actor.role !== 'super_admin' && String(rt.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }
  return rt;
};

export const createRoomType = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  const slug = slugify(payload.name);
  const dup = await RoomType.findOne({ hotelId, slug, status: { $ne: 'archived' } });
  if (dup) throw new ApiError(409, `Room type "${payload.name}" already exists`);

  return RoomType.create({
    ...payload,
    hotelId,
    slug: `${slug}-${Date.now().toString().slice(-4)}`,
  });
};

export const updateRoomType = async (actor, id, payload) => {
  const rt = await getRoomTypeById(actor, id);
  if (payload.name && payload.name !== rt.name) {
    const nextSlug = slugify(payload.name);
    const dup = await RoomType.findOne({
      hotelId: rt.hotelId,
      slug: new RegExp(`^${nextSlug}(-\\d{4})?$`),
      status: { $ne: 'archived' },
      _id: { $ne: rt._id },
    });
    if (dup) throw new ApiError(409, `Room type "${payload.name}" already exists`);
  }

  Object.assign(rt, payload);
  await rt.save();
  return rt;
};

export const updateRoomTypeStatus = async (actor, id, status) => {
  const rt = await getRoomTypeById(actor, id);
  rt.status = status;
  await rt.save();
  return rt;
};

export const archiveRoomType = async (actor, id) => {
  const rt = await getRoomTypeById(actor, id);
  const activeRooms = await Room.countDocuments({
    hotelId: rt.hotelId,
    roomTypeId: rt._id,
    isArchived: false,
  });
  if (activeRooms > 0) {
    throw new ApiError(409, 'Cannot archive room type while active rooms are assigned to it');
  }
  rt.status = 'archived';
  await rt.save();
  return rt;
};
