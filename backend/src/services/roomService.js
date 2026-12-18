import Room from '../models/Room.js';
import RoomType from '../models/RoomType.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { emitToHotel } from '../sockets/socket.js';
import { recordAudit } from './auditService.js';

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

export const listRooms = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId, isArchived: false };

  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.housekeepingStatus) filter.housekeepingStatus = query.housekeepingStatus;
  if (query.floor) filter.floor = query.floor;
  if (query.roomTypeId) filter.roomTypeId = query.roomTypeId;
  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ roomNumber: regex }, { floor: regex }, { notes: regex }];
  }

  const allowedSorts = ['roomNumber', '-roomNumber', 'floor', 'status', '-createdAt'];
  const sort = allowedSorts.includes(query.sort) ? query.sort : 'roomNumber';

  const [items, total] = await Promise.all([
    Room.find(filter)
      .populate('roomTypeId', 'name basePrice maxAdults maxChildren bedType')
      .populate('currentGuest', 'firstName lastName phone email')
      .populate('currentReservation', 'reservationNumber checkInDate checkOutDate reservationStatus paymentStatus')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Room.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const getRoomById = async (actor, roomId) => {
  const hotelId = ensureHotelId(actor);
  const room = await Room.findOne({ _id: roomId, isArchived: false })
    .populate('roomTypeId', 'name basePrice maxAdults maxChildren bedType amenities')
    .populate('currentGuest', 'firstName lastName phone email idProofType')
    .populate('currentReservation', 'reservationNumber checkInDate checkOutDate reservationStatus totalAmount paymentStatus');

  if (!room) throw new ApiError(404, 'Room not found');
  if (actor.role !== 'super_admin' && String(room.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }
  return room;
};

export const createRoom = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  const roomNumber = String(payload.roomNumber).trim().toUpperCase();

  const dup = await Room.findOne({ hotelId, roomNumber });
  if (dup) {
    throw new ApiError(409, `Room number "${roomNumber}" already exists in this hotel`);
  }

  const rt = await RoomType.findOne({ _id: payload.roomTypeId, hotelId, status: { $ne: 'archived' } });
  if (!rt) throw new ApiError(404, 'Selected room type does not belong to your hotel');

  const room = await Room.create({
    ...payload,
    hotelId,
    roomNumber,
    roomTypeId: rt._id,
  });

  const populated = await room.populate('roomTypeId', 'name basePrice maxAdults maxChildren bedType');
  emitToHotel(hotelId, 'room:updated', populated);
  await recordAudit({
    hotelId,
    actor,
    action: 'ROOM_CREATED',
    entity: 'Room',
    entityId: room._id,
    changes: { roomNumber: room.roomNumber, floor: room.floor },
  });
  return populated;
};

export const updateRoom = async (actor, roomId, payload) => {
  const room = await getRoomById(actor, roomId);

  if (payload.roomNumber) {
    const nextNumber = String(payload.roomNumber).trim().toUpperCase();
    if (nextNumber !== room.roomNumber) {
      const dup = await Room.findOne({
        hotelId: room.hotelId,
        roomNumber: nextNumber,
        _id: { $ne: room._id },
      });
      if (dup) throw new ApiError(409, `Room number "${nextNumber}" already exists in this hotel`);
      room.roomNumber = nextNumber;
    }
  }

  if (payload.roomTypeId) {
    const rt = await RoomType.findOne({ _id: payload.roomTypeId, hotelId: room.hotelId });
    if (!rt) throw new ApiError(404, 'Selected room type not found in this hotel');
    room.roomTypeId = rt._id;
  }

  const fields = ['floor', 'status', 'housekeepingStatus', 'maintenanceStatus', 'amenities', 'notes'];
  for (const field of fields) {
    if (payload[field] !== undefined) room[field] = payload[field];
  }

  await room.save();
  const populated = await room.populate('roomTypeId', 'name basePrice maxAdults maxChildren bedType');
  emitToHotel(room.hotelId, 'room:updated', populated);
  await recordAudit({
    hotelId: room.hotelId,
    actor,
    action: 'ROOM_UPDATED',
    entity: 'Room',
    entityId: room._id,
    changes: { roomNumber: room.roomNumber, updatedFields: Object.keys(payload || {}) },
  });
  return populated;
};

export const updateRoomStatus = async (actor, roomId, { status, housekeepingStatus, maintenanceStatus }) => {
  const room = await getRoomById(actor, roomId);
  if (room.status === 'occupied' && status && !['occupied', 'cleaning', 'dirty'].includes(status)) {
    throw new ApiError(400, 'Cannot mark an occupied room as available or maintenance before check-out');
  }

  if (status) room.status = status;
  if (housekeepingStatus) room.housekeepingStatus = housekeepingStatus;
  if (maintenanceStatus) room.maintenanceStatus = maintenanceStatus;

  await room.save();
  emitToHotel(room.hotelId, 'room:updated', room);
  await recordAudit({
    hotelId: room.hotelId,
    actor,
    action: 'ROOM_STATUS_UPDATED',
    entity: 'Room',
    entityId: room._id,
    changes: { status, housekeepingStatus, maintenanceStatus },
  });
  return room;
};

export const bulkUpdateRoomStatus = async (actor, { roomIds, status, housekeepingStatus }) => {
  const hotelId = ensureHotelId(actor);
  const update = {};
  if (status) update.status = status;
  if (housekeepingStatus) update.housekeepingStatus = housekeepingStatus;

  const result = await Room.updateMany(
    { _id: { $in: roomIds }, hotelId, isArchived: false, status: { $ne: 'occupied' } },
    { $set: update }
  );
  emitToHotel(hotelId, 'room:bulkUpdated', { roomIds, ...update });
  return result;
};

export const archiveRoom = async (actor, roomId) => {
  const room = await getRoomById(actor, roomId);
  if (room.status === 'occupied' || room.currentReservation) {
    throw new ApiError(400, 'Cannot archive an occupied or currently assigned room');
  }
  room.isArchived = true;
  room.status = 'out_of_service';
  await room.save();
  emitToHotel(room.hotelId, 'room:updated', room);
  await recordAudit({
    hotelId: room.hotelId,
    actor,
    action: 'ROOM_STATUS_UPDATED',
    entity: 'Room',
    entityId: room._id,
    changes: { status, housekeepingStatus, maintenanceStatus },
  });
  return room;
};
