import Guest from '../models/Guest.js';
import Reservation from '../models/Reservation.js';
import Stay from '../models/Stay.js';
import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

export const listGuests = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId, isArchived: false };

  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { phone: regex },
      { idProofNumber: regex },
    ];
  }

  const allowedSorts = ['lastName', '-lastName', '-totalSpent', '-totalStays', '-createdAt'];
  const sort = allowedSorts.includes(query.sort) ? query.sort : '-createdAt';

  const [items, total] = await Promise.all([
    Guest.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Guest.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const getGuestProfileWithHistory = async (actor, guestId) => {
  const hotelId = ensureHotelId(actor);
  const guest = await Guest.findById(guestId).lean();
  if (!guest) throw new ApiError(404, 'Guest not found');
  if (actor.role !== 'super_admin' && String(guest.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel guest access denied');
  }

  const [reservations, stays, invoices, payments] = await Promise.all([
    Reservation.find({ hotelId: guest.hotelId, guestId: guest._id })
      .populate('roomTypeId', 'name')
      .populate('roomId', 'roomNumber floor')
      .sort('-checkInDate')
      .lean(),
    Stay.find({ hotelId: guest.hotelId, guestId: guest._id })
      .populate('roomId', 'roomNumber')
      .sort('-actualCheckInAt')
      .lean(),
    Invoice.find({ hotelId: guest.hotelId, guestId: guest._id }).sort('-createdAt').lean(),
    Payment.find({ hotelId: guest.hotelId, guestId: guest._id }).sort('-paidAt').lean(),
  ]);

  return {
    guest,
    reservations,
    stays,
    invoices,
    payments,
  };
};

export const createGuest = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  return Guest.create({ ...payload, hotelId });
};

export const updateGuest = async (actor, guestId, payload) => {
  const hotelId = ensureHotelId(actor);
  const guest = await Guest.findById(guestId);
  if (!guest) throw new ApiError(404, 'Guest not found');
  if (actor.role !== 'super_admin' && String(guest.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }

  Object.assign(guest, payload);
  await guest.save();
  return guest;
};

export const archiveGuest = async (actor, guestId) => {
  const hotelId = ensureHotelId(actor);
  const guest = await Guest.findById(guestId);
  if (!guest) throw new ApiError(404, 'Guest not found');
  if (actor.role !== 'super_admin' && String(guest.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }

  const activeStay = await Stay.findOne({ hotelId: guest.hotelId, guestId: guest._id, status: 'active' });
  if (activeStay) {
    throw new ApiError(400, 'Cannot archive a guest with an active in-house stay');
  }

  guest.isArchived = true;
  await guest.save();
  return guest;
};
