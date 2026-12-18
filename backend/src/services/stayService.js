import Stay from '../models/Stay.js';
import Reservation from '../models/Reservation.js';
import Room from '../models/Room.js';
import Guest from '../models/Guest.js';
import HousekeepingTask from '../models/HousekeepingTask.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { runWithTransaction } from '../utils/transactionHelper.js';
import { ensureInvoiceForReservation, recalculateInvoiceTotals } from './invoiceService.js';
import { recordPaymentInSession } from './paymentService.js';
import { emitToHotel } from '../sockets/socket.js';
import { createNotification } from './notificationService.js';
import { recordAudit } from './auditService.js';

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

export const listStays = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId };
  if (query.status && query.status !== 'all') filter.status = query.status;

  const [items, total] = await Promise.all([
    Stay.find(filter)
      .populate('guestId', 'firstName lastName phone email idProofType idProofNumber')
      .populate('roomId', 'roomNumber floor status housekeepingStatus')
      .populate('roomTypeId', 'name basePrice')
      .populate('reservationId', 'reservationNumber checkInDate checkOutDate totalAmount paymentStatus')
      .sort('-actualCheckInAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Stay.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const getStayById = async (actor, stayId) => {
  const hotelId = ensureHotelId(actor);
  const stay = await Stay.findById(stayId)
    .populate('guestId')
    .populate('roomId')
    .populate('roomTypeId')
    .populate('reservationId');
  if (!stay) throw new ApiError(404, 'Stay record not found');
  if (actor.role !== 'super_admin' && String(stay.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }
  return stay;
};

export const checkInGuest = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  const {
    reservationId,
    roomId,
    idVerified = true,
    idProofType,
    idProofNumber,
    depositAmount = 0,
    depositMethod = 'cash',
    notes = '',
  } = payload;

  const result = await runWithTransaction(async (dbSession) => {
    const opts = dbSession ? { session: dbSession } : undefined;

    const resQuery = Reservation.findOne({ _id: reservationId, hotelId });
    if (dbSession) resQuery.session(dbSession);
    const reservation = await resQuery;
    if (!reservation) throw new ApiError(404, 'Reservation not found in your hotel');

    if (!['pending', 'confirmed'].includes(reservation.reservationStatus)) {
      throw new ApiError(400, `Cannot check in a reservation with status "${reservation.reservationStatus}"`);
    }

    const targetRoomId = roomId || reservation.roomId;
    if (!targetRoomId) {
      throw new ApiError(400, 'Please assign a room to complete check-in');
    }

    const roomQuery = Room.findOne({ _id: targetRoomId, hotelId, isArchived: false });
    if (dbSession) roomQuery.session(dbSession);
    const room = await roomQuery;
    if (!room) throw new ApiError(404, 'Assigned room not found');

    if (room.status === 'occupied') {
      throw new ApiError(409, `Room ${room.roomNumber} is already occupied`);
    }
    if (['maintenance', 'out_of_service'].includes(room.status) || room.maintenanceStatus === 'critical') {
      throw new ApiError(409, `Room ${room.roomNumber} is under maintenance and cannot be checked in`);
    }

    const activeStayQuery = Stay.findOne({ hotelId, roomId: room._id, status: 'active' });
    if (dbSession) activeStayQuery.session(dbSession);
    const activeStayOnRoom = await activeStayQuery;
    if (activeStayOnRoom) {
      throw new ApiError(409, `Room ${room.roomNumber} already has an active stay`);
    }

    if (idProofType || idProofNumber) {
      await Guest.findByIdAndUpdate(
        reservation.guestId,
        {
          $set: {
            ...(idProofType ? { idProofType } : {}),
            ...(idProofNumber ? { idProofNumber } : {}),
          },
        },
        opts
      );
    }

    const [stay] = await Stay.create(
      [
        {
          hotelId,
          reservationId: reservation._id,
          guestId: reservation.guestId,
          roomId: room._id,
          roomTypeId: reservation.roomTypeId,
          actualCheckInAt: new Date(),
          idVerified: Boolean(idVerified),
          idProofType: idProofType || '',
          idProofNumber: idProofNumber || '',
          depositAmount: Number(depositAmount || 0),
          checkedInBy: actor._id,
          status: 'active',
          notes,
        },
      ],
      opts
    );

    reservation.roomId = room._id;
    reservation.reservationStatus = 'checked_in';
    await reservation.save(opts);

    room.status = 'occupied';
    room.currentGuest = reservation.guestId;
    room.currentReservation = reservation._id;
    await room.save(opts);

    let invoice = await ensureInvoiceForReservation(reservation, stay._id, actor._id, dbSession);

    if (Number(depositAmount) > 0) {
      const paid = await recordPaymentInSession({
        hotelId,
        invoiceId: invoice._id,
        amount: Number(depositAmount),
        method: depositMethod,
        receivedBy: actor._id,
        notes: 'Check-in deposit',
        dbSession,
      });
      invoice = paid.invoice;
    }

    return { stay, room, reservation, invoice };
  });

  emitToHotel(hotelId, 'room:updated', result.room);
  emitToHotel(hotelId, 'reservation:updated', result.reservation);
  await createNotification({
    hotelId,
    type: 'check_in',
    title: 'Guest Checked In',
    message: `Room ${result.room.roomNumber} checked in (${result.reservation.reservationNumber}).`,
    metadata: { stayId: result.stay._id, roomId: result.room._id },
  });

  await recordAudit({
    hotelId,
    actor,
    action: 'GUEST_CHECKED_IN',
    entity: 'Stay',
    entityId: result.stay._id,
    changes: {
      roomNumber: result.room.roomNumber,
      reservationNumber: result.reservation.reservationNumber,
      depositAmount,
    },
  });

  return result;
};

export const checkOutGuest = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  const {
    stayId,
    reservationId,
    discount,
    paymentAmount = 0,
    paymentMethod = 'cash',
    transactionReference = '',
    notes = '',
  } = payload;

  const result = await runWithTransaction(async (dbSession) => {
    const opts = dbSession ? { session: dbSession } : undefined;
    const stayFilter = { hotelId, status: 'active' };
    if (stayId) stayFilter._id = stayId;
    else if (reservationId) stayFilter.reservationId = reservationId;
    else throw new ApiError(400, 'Either stayId or reservationId is required');

    const stayQuery = Stay.findOne(stayFilter);
    if (dbSession) stayQuery.session(dbSession);
    const stay = await stayQuery;
    if (!stay) throw new ApiError(404, 'Active stay not found');

    const now = new Date();
    if (now < stay.actualCheckInAt) {
      throw new ApiError(400, 'Check-out time cannot occur before check-in time');
    }

    const resQuery = Reservation.findById(stay.reservationId);
    if (dbSession) resQuery.session(dbSession);
    const reservation = await resQuery;

    const roomQuery = Room.findById(stay.roomId);
    if (dbSession) roomQuery.session(dbSession);
    const room = await roomQuery;

    let invoice = await ensureInvoiceForReservation(reservation, stay._id, actor._id, dbSession);
    if (discount !== undefined && discount !== null) {
      invoice.discount = Number(discount);
      await invoice.save(opts);
      invoice = await recalculateInvoiceTotals(invoice._id, dbSession);
    }

    if (Number(paymentAmount) > 0) {
      const paid = await recordPaymentInSession({
        hotelId,
        invoiceId: invoice._id,
        amount: Number(paymentAmount),
        method: paymentMethod,
        transactionReference,
        receivedBy: actor._id,
        notes: 'Check-out settlement',
        dbSession,
      });
      invoice = paid.invoice;
    }

    stay.actualCheckOutAt = now;
    stay.checkedOutBy = actor._id;
    stay.status = 'checked_out';
    if (notes) stay.notes = `${stay.notes}\n[Check-out]: ${notes}`.trim();
    await stay.save(opts);

    if (reservation) {
      reservation.reservationStatus = 'checked_out';
      await reservation.save(opts);
    }

    if (room) {
      room.status = 'cleaning';
      room.housekeepingStatus = 'dirty';
      room.currentGuest = null;
      room.currentReservation = null;
      await room.save(opts);
    }

    const [hkTask] = await HousekeepingTask.create(
      [
        {
          hotelId,
          roomId: stay.roomId,
          taskType: 'checkout_cleaning',
          priority: 'high',
          status: 'pending',
          notes: `Post check-out cleaning for ${reservation?.reservationNumber || 'stay'}`,
          createdBy: actor._id,
        },
      ],
      opts
    );

    await Guest.findByIdAndUpdate(stay.guestId, { $inc: { totalStays: 1 } }, opts);

    return { stay, room, reservation, invoice, housekeepingTask: hkTask };
  });

  emitToHotel(hotelId, 'room:updated', result.room);
  emitToHotel(hotelId, 'reservation:updated', result.reservation);
  emitToHotel(hotelId, 'housekeeping:updated', result.housekeepingTask);
  await createNotification({
    hotelId,
    type: 'check_out',
    title: 'Guest Checked Out',
    message: `Room ${result.room?.roomNumber || ''} checked out and queued for cleaning.`,
    metadata: { stayId: result.stay._id, invoiceId: result.invoice._id },
  });

  await recordAudit({
    hotelId,
    actor,
    action: 'GUEST_CHECKED_OUT',
    entity: 'Stay',
    entityId: result.stay._id,
    changes: {
      roomNumber: result.room?.roomNumber || '',
      paymentAmount: Number(paymentAmount),
      invoiceId: result.invoice?._id,
    },
  });

  return result;
};
