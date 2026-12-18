import Reservation from '../models/Reservation.js';
import Room from '../models/Room.js';
import RoomType from '../models/RoomType.js';
import Guest from '../models/Guest.js';
import Hotel from '../models/Hotel.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { runWithTransaction } from '../utils/transactionHelper.js';
import { emitToHotel } from '../sockets/socket.js';
import { createNotification } from './notificationService.js';
import { recordAudit } from './auditService.js';

const ACTIVE_BOOKING_STATUSES = ['pending', 'confirmed', 'checked_in'];

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

export const normalizeDateRange = (checkInInput, checkOutInput) => {
  const checkIn = new Date(checkInInput);
  const checkOut = new Date(checkOutInput);
  if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
    throw new ApiError(400, 'Invalid check-in or check-out date');
  }
  const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  if (nights < 1) {
    throw new ApiError(400, 'Check-out date must be at least 1 night after check-in date');
  }
  return { checkIn, checkOut, nights };
};

export const checkAvailability = async (actor, { checkInDate, checkOutDate, roomTypeId, excludeReservationId }) => {
  const hotelId = ensureHotelId(actor);
  const { checkIn, checkOut, nights } = normalizeDateRange(checkInDate, checkOutDate);

  const roomFilter = {
    hotelId,
    isArchived: false,
    status: { $nin: ['maintenance', 'out_of_service'] },
    maintenanceStatus: { $ne: 'critical' },
  };
  if (roomTypeId) roomFilter.roomTypeId = roomTypeId;

  const candidateRooms = await Room.find(roomFilter)
    .populate('roomTypeId', 'name basePrice maxAdults maxChildren bedType')
    .sort('roomNumber')
    .lean();

  const overlapFilter = {
    hotelId,
    reservationStatus: { $in: ACTIVE_BOOKING_STATUSES },
    roomId: { $ne: null },
    checkInDate: { $lt: checkOut },
    checkOutDate: { $gt: checkIn },
  };
  if (excludeReservationId) overlapFilter._id = { $ne: excludeReservationId };

  const conflictingReservations = await Reservation.find(overlapFilter).select('roomId').lean();
  const bookedRoomIds = new Set(conflictingReservations.map((r) => String(r.roomId)));

  const availableRooms = candidateRooms.filter((room) => !bookedRoomIds.has(String(room._id)));

  // Also check un-assigned roomType-level reservations if roomId wasn't assigned yet
  const unassignedOverlapFilter = {
    hotelId,
    reservationStatus: { $in: ACTIVE_BOOKING_STATUSES },
    roomId: null,
    checkInDate: { $lt: checkOut },
    checkOutDate: { $gt: checkIn },
  };
  if (excludeReservationId) unassignedOverlapFilter._id = { $ne: excludeReservationId };
  const unassignedCounts = await Reservation.aggregate([
    { $match: unassignedOverlapFilter },
    { $group: { _id: '$roomTypeId', count: { $sum: 1 } } },
  ]);
  const unassignedByType = new Map(unassignedCounts.map((c) => [String(c._id), c.count]));

  return {
    nights,
    availableRooms,
    unassignedHeldByType: Object.fromEntries(unassignedByType),
  };
};

const assertRoomAvailableForDates = async (
  hotelId,
  roomId,
  checkIn,
  checkOut,
  excludeReservationId = null,
  dbSession = null
) => {
  const roomQuery = Room.findOne({ _id: roomId, hotelId, isArchived: false });
  if (dbSession) roomQuery.session(dbSession);
  const room = await roomQuery;
  if (!room) throw new ApiError(404, 'Assigned room not found in your hotel');
  if (['maintenance', 'out_of_service'].includes(room.status) || room.maintenanceStatus === 'critical') {
    throw new ApiError(409, `Room ${room.roomNumber} is under maintenance or out of service`);
  }

  const overlapFilter = {
    hotelId,
    roomId: room._id,
    reservationStatus: { $in: ACTIVE_BOOKING_STATUSES },
    checkInDate: { $lt: checkOut },
    checkOutDate: { $gt: checkIn },
  };
  if (excludeReservationId) overlapFilter._id = { $ne: excludeReservationId };

  const conflictQuery = Reservation.findOne(overlapFilter);
  if (dbSession) conflictQuery.session(dbSession);
  const conflict = await conflictQuery;
  if (conflict) {
    throw new ApiError(
      409,
      `Double booking prevented: Room ${room.roomNumber} is already booked (${conflict.reservationNumber})`
    );
  }
  return room;
};

export const calculateServerPricing = async (hotelId, roomType, nights, discount = 0) => {
  const hotel = await Hotel.findById(hotelId).select('taxSettings');
  const rate = Number(roomType.basePrice);
  const roomSubtotal = Number((rate * nights).toFixed(2));
  const safeDiscount = Math.min(roomSubtotal, Math.max(0, Number(discount) || 0));
  const taxableBase = Math.max(0, roomSubtotal - safeDiscount);
  const taxRate = hotel?.taxSettings?.taxEnabled ? Number(hotel.taxSettings.taxRate || 0) : 0;
  const taxes = Number(((taxableBase * taxRate) / 100).toFixed(2));
  const totalAmount = Number((taxableBase + taxes).toFixed(2));
  return { rate, discount: safeDiscount, taxes, totalAmount };
};

export const listReservations = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId };

  if (query.status && query.status !== 'all') filter.reservationStatus = query.status;
  if (query.paymentStatus && query.paymentStatus !== 'all') filter.paymentStatus = query.paymentStatus;
  if (query.guestId) filter.guestId = query.guestId;
  if (query.roomId) filter.roomId = query.roomId;

  if (query.fromDate || query.toDate) {
    filter.checkInDate = {};
    if (query.fromDate) filter.checkInDate.$gte = new Date(query.fromDate);
    if (query.toDate) filter.checkInDate.$lte = new Date(query.toDate);
  }

  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    const matchingGuests = await Guest.find({
      hotelId,
      $or: [{ firstName: regex }, { lastName: regex }, { phone: regex }],
    }).select('_id');
    filter.$or = [
      { reservationNumber: regex },
      { guestId: { $in: matchingGuests.map((g) => g._id) } },
    ];
  }

  const allowedSorts = ['checkInDate', '-checkInDate', '-createdAt', 'createdAt'];
  const sort = allowedSorts.includes(query.sort) ? query.sort : '-createdAt';

  const [items, total] = await Promise.all([
    Reservation.find(filter)
      .populate('guestId', 'firstName lastName phone email')
      .populate('roomTypeId', 'name basePrice')
      .populate('roomId', 'roomNumber floor status')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Reservation.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const getReservationCalendar = async (actor, { startDate, endDate }) => {
  const hotelId = ensureHotelId(actor);
  const start = startDate ? new Date(startDate) : new Date(Date.now() - 3 * 86400000);
  const end = endDate ? new Date(endDate) : new Date(Date.now() + 14 * 86400000);

  const [rooms, reservations] = await Promise.all([
    Room.find({ hotelId, isArchived: false })
      .populate('roomTypeId', 'name basePrice')
      .sort('roomNumber')
      .lean(),
    Reservation.find({
      hotelId,
      reservationStatus: { $in: ['pending', 'confirmed', 'checked_in', 'checked_out'] },
      checkInDate: { $lt: end },
      checkOutDate: { $gt: start },
    })
      .populate('guestId', 'firstName lastName phone')
      .populate('roomTypeId', 'name')
      .populate('roomId', 'roomNumber')
      .sort('checkInDate')
      .lean(),
  ]);

  return { startDate: start, endDate: end, rooms, reservations };
};

export const getReservationById = async (actor, id) => {
  const hotelId = ensureHotelId(actor);
  const reservation = await Reservation.findById(id)
    .populate('guestId')
    .populate('roomTypeId')
    .populate('roomId');
  if (!reservation) throw new ApiError(404, 'Reservation not found');
  if (actor.role !== 'super_admin' && String(reservation.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel reservation access denied');
  }
  return reservation;
};

export const createReservation = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  const { checkIn, checkOut, nights } = normalizeDateRange(payload.checkInDate, payload.checkOutDate);

  const [guest, roomType] = await Promise.all([
    Guest.findOne({ _id: payload.guestId, hotelId, isArchived: false }),
    RoomType.findOne({ _id: payload.roomTypeId, hotelId, status: 'active' }),
  ]);
  if (!guest) throw new ApiError(404, 'Guest not found in your hotel');
  if (!roomType) throw new ApiError(404, 'Active room type not found in your hotel');

  const pricing = await calculateServerPricing(hotelId, roomType, nights, payload.discount);
  const reservationNumber = `RES-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

  const created = await runWithTransaction(async (dbSession) => {
    let assignedRoom = null;
    if (payload.roomId) {
      assignedRoom = await assertRoomAvailableForDates(
        hotelId,
        payload.roomId,
        checkIn,
        checkOut,
        null,
        dbSession
      );
      if (String(assignedRoom.roomTypeId) !== String(roomType._id)) {
        throw new ApiError(400, 'Assigned room does not match selected room type');
      }
    } else {
      const avail = await checkAvailability(actor, {
        checkInDate: checkIn,
        checkOutDate: checkOut,
        roomTypeId: roomType._id,
      });
      const held = avail.unassignedHeldByType[String(roomType._id)] || 0;
      if (avail.availableRooms.length - held <= 0) {
        throw new ApiError(409, `No ${roomType.name} rooms available for selected dates`);
      }
    }

    const opts = dbSession ? { session: dbSession } : undefined;
    const [reservation] = await Reservation.create(
      [
        {
          hotelId,
          reservationNumber,
          guestId: guest._id,
          roomTypeId: roomType._id,
          roomId: assignedRoom?._id || null,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          adults: payload.adults || 1,
          children: payload.children || 0,
          nights,
          ...pricing,
          reservationStatus: payload.reservationStatus || 'confirmed',
          specialRequests: payload.specialRequests || '',
          bookingSource: payload.bookingSource || 'direct',
          createdBy: actor._id,
        },
      ],
      opts
    );

    if (assignedRoom && assignedRoom.status === 'available') {
      const today = new Date();
      if (checkIn <= new Date(today.getTime() + 24 * 60 * 60 * 1000)) {
        assignedRoom.status = 'reserved';
        await assignedRoom.save(opts);
        emitToHotel(hotelId, 'room:updated', assignedRoom);
      }
    }

    return reservation;
  });

  const populated = await getReservationById(actor, created._id);
  emitToHotel(hotelId, 'reservation:created', populated);
  await createNotification({
    hotelId,
    type: 'reservation',
    title: 'New Reservation Created',
    message: `${reservationNumber} for ${guest.firstName} ${guest.lastName} (${nights} nights).`,
    metadata: { reservationId: populated._id },
  });

  await recordAudit({
    hotelId,
    actor,
    action: 'RESERVATION_CREATED',
    entity: 'Reservation',
    entityId: populated._id,
    changes: {
      reservationNumber,
      nights,
      totalAmount: pricing.totalAmount,
      bookingSource: payload.bookingSource || 'direct',
    },
  });

  return populated;
};

export const updateReservation = async (actor, id, payload) => {
  const reservation = await getReservationById(actor, id);
  if (['checked_out', 'cancelled'].includes(reservation.reservationStatus)) {
    throw new ApiError(400, `Cannot modify a ${reservation.reservationStatus} reservation`);
  }

  const nextCheckIn = payload.checkInDate ? new Date(payload.checkInDate) : reservation.checkInDate;
  const nextCheckOut = payload.checkOutDate ? new Date(payload.checkOutDate) : reservation.checkOutDate;
  const { checkIn, checkOut, nights } = normalizeDateRange(nextCheckIn, nextCheckOut);

  const nextRoomTypeId = payload.roomTypeId || reservation.roomTypeId._id || reservation.roomTypeId;
  const roomType = await RoomType.findOne({ _id: nextRoomTypeId, hotelId: reservation.hotelId });
  if (!roomType) throw new ApiError(404, 'Room type not found');

  const nextRoomId = payload.roomId !== undefined ? payload.roomId : reservation.roomId?._id || reservation.roomId;
  if (nextRoomId) {
    const room = await assertRoomAvailableForDates(
      reservation.hotelId,
      nextRoomId,
      checkIn,
      checkOut,
      reservation._id
    );
    if (String(room.roomTypeId) !== String(roomType._id)) {
      throw new ApiError(400, 'Assigned room does not match room type');
    }
    reservation.roomId = room._id;
  } else {
    reservation.roomId = null;
  }

  const pricing = await calculateServerPricing(
    reservation.hotelId,
    roomType,
    nights,
    payload.discount !== undefined ? payload.discount : reservation.discount
  );

  reservation.roomTypeId = roomType._id;
  reservation.checkInDate = checkIn;
  reservation.checkOutDate = checkOut;
  reservation.nights = nights;
  reservation.rate = pricing.rate;
  reservation.discount = pricing.discount;
  reservation.taxes = pricing.taxes;
  reservation.totalAmount = pricing.totalAmount;

  if (payload.adults !== undefined) reservation.adults = payload.adults;
  if (payload.children !== undefined) reservation.children = payload.children;
  if (payload.specialRequests !== undefined) reservation.specialRequests = payload.specialRequests;
  if (payload.bookingSource !== undefined) reservation.bookingSource = payload.bookingSource;
  if (payload.reservationStatus !== undefined) reservation.reservationStatus = payload.reservationStatus;

  await reservation.save();
  const updated = await getReservationById(actor, reservation._id);
  emitToHotel(reservation.hotelId, 'reservation:updated', updated);
  await recordAudit({
    hotelId: reservation.hotelId,
    actor,
    action: 'RESERVATION_UPDATED',
    entity: 'Reservation',
    entityId: reservation._id,
    changes: {
      reservationNumber: reservation.reservationNumber,
      reservationStatus: reservation.reservationStatus,
      totalAmount: reservation.totalAmount,
    },
  });
  return updated;
};

export const cancelReservation = async (actor, id, reason = '') => {
  const reservation = await getReservationById(actor, id);
  if (['checked_in', 'checked_out', 'cancelled'].includes(reservation.reservationStatus)) {
    throw new ApiError(400, `Cannot cancel reservation in ${reservation.reservationStatus} status`);
  }

  reservation.reservationStatus = 'cancelled';
  if (reason) reservation.specialRequests = `${reservation.specialRequests}\n[Cancelled]: ${reason}`.trim();
  await reservation.save();

  if (reservation.roomId) {
    const room = await Room.findById(reservation.roomId._id || reservation.roomId);
    if (room && room.status === 'reserved') {
      room.status = 'available';
      await room.save();
      emitToHotel(reservation.hotelId, 'room:updated', room);
    }
  }

  emitToHotel(reservation.hotelId, 'reservation:updated', reservation);
  await createNotification({
    hotelId: reservation.hotelId,
    type: 'cancellation',
    title: 'Reservation Cancelled',
    message: `Reservation ${reservation.reservationNumber} was cancelled.`,
    metadata: { reservationId: reservation._id },
  });

  await recordAudit({
    hotelId: reservation.hotelId,
    actor,
    action: 'RESERVATION_CANCELLED',
    entity: 'Reservation',
    entityId: reservation._id,
    changes: { reservationNumber: reservation.reservationNumber, reason },
  });

  return reservation;
};
