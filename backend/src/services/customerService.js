import Hotel from '../models/Hotel.js';
import RoomType from '../models/RoomType.js';
import Room from '../models/Room.js';
import Guest from '../models/Guest.js';
import Reservation from '../models/Reservation.js';
import Stay from '../models/Stay.js';
import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import Service from '../models/Service.js';
import ServiceRequest from '../models/ServiceRequest.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { runWithTransaction } from '../utils/transactionHelper.js';
import { emitToHotel, emitToUser } from '../sockets/socket.js';
import { createNotification } from './notificationService.js';
import {
  calculateServerPricing,
  checkAvailability,
  normalizeDateRange,
} from './reservationService.js';
import {
  addInvoiceItem,
  ensureInvoiceForReservation,
  getInvoiceById,
} from './invoiceService.js';
import { recordPaymentInSession } from './paymentService.js';

const ACTIVE_BOOKING_STATUSES = ['pending', 'confirmed', 'checked_in'];

const findCustomerGuestIds = async (user) => {
  const guests = await Guest.find({
    isArchived: false,
    $or: [{ userId: user._id }, { userId: null, email: user.email }],
  })
    .select('_id hotelId userId')
    .lean();
  return guests;
};

const ensureGuestLinkForHotel = async (user, hotelId, extra = {}) => {
  let guest = await Guest.findOne({
    hotelId,
    isArchived: false,
    $or: [{ userId: user._id }, { userId: null, email: user.email }],
  });

  const parts = String(user.name || 'Guest User').trim().split(/\s+/);
  const firstName = parts[0] || 'Guest';
  const lastName = parts.slice(1).join(' ') || 'User';

  if (!guest) {
    guest = await Guest.create({
      hotelId,
      userId: user._id,
      firstName,
      lastName,
      email: user.email,
      phone: user.phone || '0000000000',
      idProofType: extra.idProofType || '',
      idProofNumber: extra.idProofNumber || '',
    });
  } else {
    let changed = false;
    if (!guest.userId) {
      guest.userId = user._id;
      changed = true;
    }
    if (extra.idProofType && !guest.idProofType) {
      guest.idProofType = extra.idProofType;
      changed = true;
    }
    if (extra.idProofNumber && !guest.idProofNumber) {
      guest.idProofNumber = extra.idProofNumber;
      changed = true;
    }
    if (changed) await guest.save();
  }

  return guest;
};

const assertOwnedReservation = async (user, reservationId) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => String(g._id));
  const reservation = await Reservation.findById(reservationId)
    .populate('hotelId', 'hotelName address phone email starRating currency checkInTime checkOutTime')
    .populate('guestId', 'firstName lastName email phone idProofType')
    .populate('roomTypeId', 'name description basePrice maxAdults maxChildren bedType amenities images')
    .populate('roomId', 'roomNumber floor status housekeepingStatus');

  if (!reservation) throw new ApiError(404, 'Booking not found');
  if (!guestIds.includes(String(reservation.guestId?._id || reservation.guestId))) {
    throw new ApiError(403, 'Forbidden: you do not have access to this booking');
  }
  return reservation;
};

export const listPublicHotels = async (query = {}) => {
  const filter = { status: 'active' };
  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ hotelName: regex }, { 'address.city': regex }, { 'address.country': regex }];
  }
  const hotels = await Hotel.find(filter)
    .select('hotelName logo description email phone address hotelType starRating checkInTime checkOutTime currency')
    .sort('hotelName')
    .lean();

  const hotelIds = hotels.map((h) => h._id);
  const roomTypes = await RoomType.find({
    hotelId: { $in: hotelIds },
    status: 'active',
    isArchived: { $ne: true },
  })
    .select('hotelId name basePrice maxAdults maxChildren bedType amenities images')
    .lean();

  const byHotel = new Map();
  roomTypes.forEach((rt) => {
    const key = String(rt.hotelId);
    if (!byHotel.has(key)) byHotel.set(key, []);
    byHotel.get(key).push(rt);
  });

  return hotels.map((h) => ({
    ...h,
    roomTypes: byHotel.get(String(h._id)) || [],
  }));
};

export const listBrowseRooms = async (query = {}) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { status: 'active', isArchived: { $ne: true } };
  if (query.hotelId) filter.hotelId = query.hotelId;
  if (query.guests) filter.maxAdults = { $gte: Number(query.guests) || 1 };
  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  const activeHotels = await Hotel.find({ status: 'active' }).select('_id').lean();
  const activeHotelIds = activeHotels.map((h) => h._id);
  if (!filter.hotelId) {
    filter.hotelId = { $in: activeHotelIds };
  } else if (!activeHotelIds.some((id) => String(id) === String(filter.hotelId))) {
    return { items: [], meta: buildPaginationMeta(0, page, limit) };
  }

  const [items, total] = await Promise.all([
    RoomType.find(filter)
      .populate('hotelId', 'hotelName address hotelType starRating currency logo checkInTime checkOutTime')
      .sort(query.sort === '-basePrice' ? '-basePrice' : 'basePrice')
      .skip(skip)
      .limit(limit)
      .lean(),
    RoomType.countDocuments(filter),
  ]);

  const rtIds = items.map((rt) => rt._id);
  const roomCounts = await Room.aggregate([
    {
      $match: {
        roomTypeId: { $in: rtIds },
        isArchived: false,
        status: { $nin: ['maintenance', 'out_of_service'] },
        maintenanceStatus: { $ne: 'critical' },
      },
    },
    { $group: { _id: '$roomTypeId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(roomCounts.map((c) => [String(c._id), c.count]));

  return {
    items: items.map((rt) => ({
      ...rt,
      activeInventoryCount: countMap.get(String(rt._id)) || 0,
    })),
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getBrowseRoomDetails = async (roomTypeId) => {
  const roomType = await RoomType.findOne({
    _id: roomTypeId,
    status: 'active',
    isArchived: { $ne: true },
  })
    .populate('hotelId', 'hotelName description address hotelType starRating currency checkInTime checkOutTime taxSettings phone email logo')
    .lean();
  if (!roomType || !roomType.hotelId) throw new ApiError(404, 'Room category not found');

  const physicalRoomsCount = await Room.countDocuments({
    hotelId: roomType.hotelId._id,
    roomTypeId: roomType._id,
    isArchived: false,
    status: { $nin: ['maintenance', 'out_of_service'] },
    maintenanceStatus: { $ne: 'critical' },
  });

  return { ...roomType, activeInventoryCount: physicalRoomsCount };
};

export const searchCustomerAvailability = async (query) => {
  const hotel = await Hotel.findOne({ _id: query.hotelId, status: 'active' }).select('taxSettings currency hotelName');
  if (!hotel) throw new ApiError(404, 'Active hotel not found');

  const checkIn = new Date(query.checkInDate);
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  if (checkIn < todayStart) {
    throw new ApiError(400, 'Check-in date cannot be in the past');
  }

  const avail = await checkAvailability({ hotelId: hotel._id }, query);
  let roomTypes = [];
  if (query.roomTypeId) {
    const rt = await RoomType.findOne({
      _id: query.roomTypeId,
      hotelId: hotel._id,
      status: 'active',
      isArchived: { $ne: true },
    }).lean();
    if (!rt) throw new ApiError(404, 'Active room category not found in this hotel');
    if (query.guests && Number(query.guests) > rt.maxAdults + rt.maxChildren) {
      throw new ApiError(400, `Guest count exceeds maximum capacity (${rt.maxAdults + rt.maxChildren})`);
    }
    const pricing = await calculateServerPricing(hotel._id, rt, avail.nights, 0);
    const held = avail.unassignedHeldByType[String(rt._id)] || 0;
    const availableCount = Math.max(0, avail.availableRooms.length - held);
    roomTypes = [{ ...rt, availableCount, pricing }];
  }

  return {
    nights: avail.nights,
    currency: hotel.currency || 'USD',
    availableRooms: avail.availableRooms,
    unassignedHeldByType: avail.unassignedHeldByType,
    roomTypes,
  };
};

export const createCustomerBooking = async (user, payload) => {
  const hotel = await Hotel.findOne({ _id: payload.hotelId, status: 'active' });
  if (!hotel) throw new ApiError(404, 'Hotel not found or unavailable');

  const { checkIn, checkOut, nights } = normalizeDateRange(payload.checkInDate, payload.checkOutDate);
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  if (checkIn < todayStart) {
    throw new ApiError(400, 'Check-in date cannot be in the past');
  }

  const roomType = await RoomType.findOne({
    _id: payload.roomTypeId,
    hotelId: hotel._id,
    status: 'active',
    isArchived: { $ne: true },
  });
  if (!roomType) throw new ApiError(404, 'Active room type not found in selected hotel');

  const totalGuests = Number(payload.adults || 1) + Number(payload.children || 0);
  if (totalGuests > roomType.maxAdults + roomType.maxChildren) {
    throw new ApiError(
      400,
      `Selected room type accommodates up to ${roomType.maxAdults + roomType.maxChildren} guests`
    );
  }

  const guest = await ensureGuestLinkForHotel(user, hotel._id, {
    idProofType: payload.idProofType,
    idProofNumber: payload.idProofNumber,
  });

  const pricing = await calculateServerPricing(hotel._id, roomType, nights, 0);
  const reservationNumber = `RES-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

  const created = await runWithTransaction(async (dbSession) => {
    const avail = await checkAvailability({ hotelId: hotel._id }, {
      checkInDate: checkIn,
      checkOutDate: checkOut,
      roomTypeId: roomType._id,
    });

    let assignedRoom = null;
    if (payload.roomId) {
      assignedRoom = avail.availableRooms.find((r) => String(r._id) === String(payload.roomId));
      if (!assignedRoom) {
        throw new ApiError(409, 'Selected room is unavailable for these dates');
      }
    } else {
      const held = avail.unassignedHeldByType[String(roomType._id)] || 0;
      if (avail.availableRooms.length - held <= 0) {
        throw new ApiError(409, `No ${roomType.name} rooms available for selected dates`);
      }
      assignedRoom = avail.availableRooms[0] || null;
    }

    const opts = dbSession ? { session: dbSession } : undefined;
    const [reservation] = await Reservation.create(
      [
        {
          hotelId: hotel._id,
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
          reservationStatus: 'confirmed',
          specialRequests: payload.specialRequests || '',
          bookingSource: 'website',
          createdBy: user._id,
        },
      ],
      opts
    );

    const invoice = await ensureInvoiceForReservation(reservation, null, user._id, dbSession);
    return { reservation, invoice };
  });

  const populatedReservation = await assertOwnedReservation(user, created.reservation._id);
  emitToHotel(hotel._id, 'reservation:created', populatedReservation);

  await createNotification({
    hotelId: hotel._id,
    type: 'reservation',
    title: 'New Online Booking',
    message: `${reservationNumber} booked by ${user.name} (${nights} nights).`,
    metadata: { reservationId: populatedReservation._id },
  });

  await createNotification({
    hotelId: hotel._id,
    recipientId: user._id,
    type: 'reservation',
    title: 'Booking Confirmed',
    message: `Your stay ${reservationNumber} at ${hotel.hotelName} is confirmed.`,
    metadata: { reservationId: populatedReservation._id, invoiceId: created.invoice._id },
    customerOnly: true,
  });

  return { reservation: populatedReservation, invoice: created.invoice };
};

export const getCustomerDashboard = async (user) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => g._id);

  if (!guestIds.length) {
    return {
      stats: {
        totalBookings: 0,
        upcomingBookings: 0,
        activeStays: 0,
        outstandingAmount: 0,
      },
      upcomingReservation: null,
      activeStay: null,
      recentBookings: [],
    };
  }

  const now = new Date();
  const [totalBookings, upcomingBookings, activeStay, invoices, recentBookings] = await Promise.all([
    Reservation.countDocuments({ guestId: { $in: guestIds } }),
    Reservation.find({
      guestId: { $in: guestIds },
      reservationStatus: { $in: ['pending', 'confirmed'] },
      checkOutDate: { $gte: now },
    })
      .populate('hotelId', 'hotelName address currency checkInTime checkOutTime phone email')
      .populate('roomTypeId', 'name basePrice')
      .populate('roomId', 'roomNumber floor')
      .sort('checkInDate')
      .lean(),
    Stay.findOne({ guestId: { $in: guestIds }, status: 'active' })
      .populate('hotelId', 'hotelName address currency phone email checkOutTime')
      .populate('roomId', 'roomNumber floor status')
      .populate('roomTypeId', 'name')
      .populate('reservationId', 'reservationNumber checkInDate checkOutDate')
      .lean(),
    Invoice.find({ guestId: { $in: guestIds }, status: { $ne: 'cancelled' } })
      .select('balanceDue')
      .lean(),
    Reservation.find({ guestId: { $in: guestIds } })
      .populate('hotelId', 'hotelName currency')
      .populate('roomTypeId', 'name')
      .sort('-createdAt')
      .limit(5)
      .lean(),
  ]);

  const outstandingAmount = Number(
    invoices.reduce((sum, inv) => sum + Number(inv.balanceDue || 0), 0).toFixed(2)
  );

  return {
    stats: {
      totalBookings,
      upcomingBookings: upcomingBookings.length,
      activeStays: activeStay ? 1 : 0,
      outstandingAmount,
    },
    upcomingReservation: upcomingBookings[0] || null,
    activeStay: activeStay || null,
    recentBookings,
  };
};

export const listCustomerBookings = async (user, query = {}) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => g._id);
  const { page, limit, skip } = getPaginationParams(query);

  if (!guestIds.length) {
    return { items: [], meta: buildPaginationMeta(0, page, limit) };
  }

  const filter = { guestId: { $in: guestIds } };
  if (query.filter === 'upcoming') {
    filter.reservationStatus = { $in: ['pending', 'confirmed'] };
  } else if (query.filter === 'active') {
    filter.reservationStatus = 'checked_in';
  } else if (query.filter === 'completed') {
    filter.reservationStatus = 'checked_out';
  } else if (query.filter === 'cancelled') {
    filter.reservationStatus = { $in: ['cancelled', 'no_show'] };
  }

  const [items, total] = await Promise.all([
    Reservation.find(filter)
      .populate('hotelId', 'hotelName address currency phone email')
      .populate('roomTypeId', 'name basePrice bedType')
      .populate('roomId', 'roomNumber floor')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Reservation.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const getCustomerBookingById = async (user, reservationId) => {
  const reservation = await assertOwnedReservation(user, reservationId);
  const [stay, invoice] = await Promise.all([
    Stay.findOne({ reservationId: reservation._id }).populate('roomId', 'roomNumber floor').lean(),
    Invoice.findOne({ reservationId: reservation._id, status: { $ne: 'cancelled' } }).lean(),
  ]);
  return { reservation, stay, invoice };
};

export const cancelCustomerBooking = async (user, reservationId, reason = '') => {
  const reservation = await assertOwnedReservation(user, reservationId);
  if (['checked_in', 'checked_out', 'cancelled'].includes(reservation.reservationStatus)) {
    throw new ApiError(400, `Cannot cancel a booking in "${reservation.reservationStatus}" status`);
  }

  reservation.reservationStatus = 'cancelled';
  if (reason) {
    reservation.specialRequests = `${reservation.specialRequests ? `${reservation.specialRequests} | ` : ''}Cancelled by guest: ${reason}`;
  }
  await reservation.save();

  if (reservation.roomId) {
    const room = await Room.findById(reservation.roomId._id || reservation.roomId);
    if (room && room.status === 'reserved') {
      room.status = 'available';
      await room.save();
      emitToHotel(reservation.hotelId._id || reservation.hotelId, 'room:updated', room);
    }
  }

  await Invoice.updateMany(
    { reservationId: reservation._id, amountPaid: 0 },
    { $set: { status: 'cancelled' } }
  );

  emitToHotel(reservation.hotelId._id || reservation.hotelId, 'reservation:updated', reservation);

  await createNotification({
    hotelId: reservation.hotelId._id || reservation.hotelId,
    recipientId: user._id,
    type: 'cancellation',
    title: 'Booking Cancelled',
    message: `Reservation ${reservation.reservationNumber} has been cancelled.`,
    metadata: { reservationId: reservation._id },
    customerOnly: true,
  });

  return reservation;
};

export const getCustomerActiveStay = async (user) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => g._id);
  if (!guestIds.length) return null;

  const stay = await Stay.findOne({ guestId: { $in: guestIds }, status: 'active' })
    .populate('hotelId', 'hotelName address phone email currency checkInTime checkOutTime')
    .populate('roomId', 'roomNumber floor status')
    .populate('roomTypeId', 'name amenities bedType')
    .populate('reservationId', 'reservationNumber checkInDate checkOutDate adults children')
    .lean();

  if (!stay) return null;

  const [invoice, services, serviceRequests] = await Promise.all([
    Invoice.findOne({ reservationId: stay.reservationId._id, status: { $ne: 'cancelled' } }).lean(),
    Service.find({ hotelId: stay.hotelId._id, isActive: true }).sort('name').lean(),
    ServiceRequest.find({ userId: user._id, stayId: stay._id }).sort('-createdAt').lean(),
  ]);

  return { stay, invoice, services, serviceRequests };
};

export const listCustomerServicesAndRequests = async (user, query = {}) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => g._id);

  let targetHotelId = query.hotelId || null;
  if (!targetHotelId && guestIds.length) {
    const activeStay = await Stay.findOne({ guestId: { $in: guestIds }, status: 'active' }).select('hotelId').lean();
    if (activeStay) targetHotelId = activeStay.hotelId;
    else {
      const latestRes = await Reservation.findOne({ guestId: { $in: guestIds }, reservationStatus: { $in: ACTIVE_BOOKING_STATUSES } }).sort('-createdAt').select('hotelId').lean();
      if (latestRes) targetHotelId = latestRes.hotelId;
    }
  }

  const [services, requests] = await Promise.all([
    targetHotelId ? Service.find({ hotelId: targetHotelId, isActive: true }).sort('name').lean() : [],
    ServiceRequest.find({ userId: user._id })
      .populate('hotelId', 'hotelName currency')
      .sort('-createdAt')
      .limit(50)
      .lean(),
  ]);

  return { services, requests, activeHotelId: targetHotelId };
};

export const submitCustomerServiceRequest = async (user, payload) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => String(g._id));
  if (!guestIds.length) throw new ApiError(400, 'You must have an active stay or reservation to request hotel services');

  const stayFilter = payload.stayId
    ? { _id: payload.stayId, guestId: { $in: guestIds }, status: 'active' }
    : { guestId: { $in: guestIds }, status: 'active' };

  const stay = await Stay.findOne(stayFilter);
  if (!stay) {
    throw new ApiError(400, 'Service requests are available during an active checked-in stay');
  }

  const service = await Service.findOne({
    _id: payload.serviceId,
    hotelId: stay.hotelId,
    isActive: true,
  });
  if (!service) throw new ApiError(404, 'Selected hotel service is not available');

  const quantity = Math.max(1, Number(payload.quantity || 1));
  const unitPrice = Number(service.price || 0);
  const total = Number((unitPrice * quantity).toFixed(2));

  const invoice = await ensureInvoiceForReservation(
    await Reservation.findById(stay.reservationId),
    stay._id,
    user._id
  );

  await addInvoiceItem(
    { _id: user._id, role: user.role, hotelId: stay.hotelId },
    invoice._id,
    { serviceId: service._id, quantity }
  );

  const reqDoc = await ServiceRequest.create({
    hotelId: stay.hotelId,
    userId: user._id,
    guestId: stay.guestId,
    stayId: stay._id,
    reservationId: stay.reservationId,
    invoiceId: invoice._id,
    serviceId: service._id,
    serviceName: service.name,
    quantity,
    unitPrice,
    total,
    status: 'requested',
    notes: payload.notes || '',
  });

  await createNotification({
    hotelId: stay.hotelId,
    type: 'system',
    title: 'Guest Service Request',
    message: `${service.name} (x${quantity}) requested by ${user.name}.`,
    metadata: { serviceRequestId: reqDoc._id, stayId: stay._id },
  });

  await createNotification({
    hotelId: stay.hotelId,
    recipientId: user._id,
    type: 'system',
    title: 'Service Request Submitted',
    message: `${service.name} (x${quantity}) has been submitted and added to your folio.`,
    metadata: { serviceRequestId: reqDoc._id },
    customerOnly: true,
  });

  return reqDoc;
};

export const listCustomerInvoices = async (user, query = {}) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => g._id);
  const { page, limit, skip } = getPaginationParams(query);
  if (!guestIds.length) return { items: [], meta: buildPaginationMeta(0, page, limit) };

  const filter = { guestId: { $in: guestIds } };
  if (query.status && query.status !== 'all') filter.status = query.status;

  const [items, total] = await Promise.all([
    Invoice.find(filter)
      .populate('hotelId', 'hotelName currency address phone email')
      .populate('reservationId', 'reservationNumber checkInDate checkOutDate')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Invoice.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const getCustomerInvoiceById = async (user, invoiceId) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => String(g._id));
  const invDoc = await Invoice.findById(invoiceId).select('guestId hotelId').lean();
  if (!invDoc) throw new ApiError(404, 'Invoice not found');
  if (!guestIds.includes(String(invDoc.guestId))) {
    throw new ApiError(403, 'Forbidden: you cannot access another guest invoice');
  }
  return getInvoiceById({ _id: user._id, role: user.role, hotelId: invDoc.hotelId }, invoiceId);
};

export const listCustomerPayments = async (user, query = {}) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => g._id);
  const { page, limit, skip } = getPaginationParams(query);
  if (!guestIds.length) return { items: [], meta: buildPaginationMeta(0, page, limit) };

  const [items, total] = await Promise.all([
    Payment.find({ guestId: { $in: guestIds } })
      .populate('hotelId', 'hotelName currency')
      .populate('invoiceId', 'invoiceNumber totalAmount balanceDue')
      .sort('-paidAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Payment.countDocuments({ guestId: { $in: guestIds } }),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const makeCustomerPayment = async (user, payload) => {
  const guests = await findCustomerGuestIds(user);
  const guestIds = guests.map((g) => String(g._id));
  const invoice = await Invoice.findById(payload.invoiceId);
  if (!invoice) throw new ApiError(404, 'Invoice not found');
  if (!guestIds.includes(String(invoice.guestId))) {
    throw new ApiError(403, 'Forbidden: you cannot pay another guest invoice');
  }

  const result = await runWithTransaction((dbSession) =>
    recordPaymentInSession({
      hotelId: invoice.hotelId,
      invoiceId: invoice._id,
      amount: payload.amount,
      method: payload.method || 'online',
      transactionReference: payload.transactionReference || '',
      receivedBy: user._id,
      notes: payload.notes || 'Paid via Customer Portal',
      dbSession,
    })
  );

  await createNotification({
    hotelId: invoice.hotelId,
    recipientId: user._id,
    type: 'payment',
    title: 'Payment Recorded',
    message: `Payment of ${payload.amount} received for invoice ${invoice.invoiceNumber}.`,
    metadata: { invoiceId: invoice._id, paymentId: result.payment._id },
    customerOnly: true,
  });

  return result;
};

export const listCustomerNotifications = async (user, query = {}) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { recipientId: user._id };
  if (query.unreadOnly === 'true') filter.isRead = false;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort('-createdAt').skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipientId: user._id, isRead: false }),
  ]);

  return { items, meta: { ...buildPaginationMeta(total, page, limit), unreadCount } };
};

export const markCustomerNotificationRead = async (user, id) => {
  const updated = await Notification.findOneAndUpdate(
    { _id: id, recipientId: user._id },
    { $set: { isRead: true } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Notification not found');
  return updated;
};

export const markAllCustomerNotificationsRead = async (user) => {
  await Notification.updateMany(
    { recipientId: user._id, isRead: false },
    { $set: { isRead: true } }
  );
  return { ok: true };
};
