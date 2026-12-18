import Invoice from '../models/Invoice.js';
import InvoiceItem from '../models/InvoiceItem.js';
import Service from '../models/Service.js';
import Reservation from '../models/Reservation.js';
import Hotel from '../models/Hotel.js';
import Guest from '../models/Guest.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { runWithTransaction } from '../utils/transactionHelper.js';

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

export const syncGuestBalance = async (hotelId, guestId, dbSession = null) => {
  const invoicesQuery = Invoice.find({ hotelId, guestId, status: { $ne: 'cancelled' } });
  if (dbSession) invoicesQuery.session(dbSession);
  const invoices = await invoicesQuery;
  const outstanding = Number(
    invoices.reduce((sum, inv) => sum + (inv.balanceDue || 0), 0).toFixed(2)
  );
  const opts = dbSession ? { session: dbSession } : undefined;
  await Guest.findByIdAndUpdate(guestId, { $set: { outstandingBalance: outstanding } }, opts);
};

export const recalculateInvoiceTotals = async (invoiceId, dbSession = null) => {
  const invQuery = Invoice.findById(invoiceId);
  if (dbSession) invQuery.session(dbSession);
  const invoice = await invQuery;
  if (!invoice) throw new ApiError(404, 'Invoice not found');

  const itemsQuery = InvoiceItem.find({ invoiceId: invoice._id });
  if (dbSession) itemsQuery.session(dbSession);
  const items = await itemsQuery;

  const hotelQuery = Hotel.findById(invoice.hotelId).select('taxSettings');
  if (dbSession) hotelQuery.session(dbSession);
  const hotel = await hotelQuery;

  const subtotal = Number(items.reduce((sum, i) => sum + Number(i.totalPrice || 0), 0).toFixed(2));
  const taxableSubtotal = Number(
    items.filter((i) => i.taxable !== false).reduce((sum, i) => sum + Number(i.totalPrice || 0), 0).toFixed(2)
  );

  const safeDiscount = Math.min(subtotal, Math.max(0, Number(invoice.discount || 0)));
  const taxableRatio = subtotal > 0 ? taxableSubtotal / subtotal : 0;
  const taxableAfterDiscount = Math.max(0, taxableSubtotal - safeDiscount * taxableRatio);
  const taxRate = hotel?.taxSettings?.taxEnabled ? Number(hotel.taxSettings.taxRate || 0) : 0;
  const tax = Number(((taxableAfterDiscount * taxRate) / 100).toFixed(2));
  const totalAmount = Number((Math.max(0, subtotal - safeDiscount) + tax).toFixed(2));
  const amountPaid = Number((invoice.amountPaid || 0).toFixed(2));
  const balanceDue = Number(Math.max(0, totalAmount - amountPaid).toFixed(2));

  invoice.subtotal = subtotal;
  invoice.discount = safeDiscount;
  invoice.taxRate = taxRate;
  invoice.tax = tax;
  invoice.totalAmount = totalAmount;
  invoice.balanceDue = balanceDue;

  if (invoice.status !== 'cancelled') {
    if (amountPaid >= totalAmount && totalAmount > 0) {
      invoice.paymentStatus = 'paid';
      invoice.status = 'paid';
    } else if (amountPaid > 0) {
      invoice.paymentStatus = 'partial';
      invoice.status = 'partially_paid';
    } else {
      invoice.paymentStatus = 'unpaid';
      if (invoice.status === 'paid' || invoice.status === 'partially_paid') {
        invoice.status = 'issued';
      }
    }
  }

  const opts = dbSession ? { session: dbSession } : undefined;
  await invoice.save(opts);
  await syncGuestBalance(invoice.hotelId, invoice.guestId, dbSession);

  return invoice;
};

export const ensureInvoiceForReservation = async (reservation, stayId = null, actorId = null, dbSession = null) => {
  const existingQuery = Invoice.findOne({
    hotelId: reservation.hotelId,
    reservationId: reservation._id,
    status: { $ne: 'cancelled' },
  });
  if (dbSession) existingQuery.session(dbSession);
  let invoice = await existingQuery;

  const opts = dbSession ? { session: dbSession } : undefined;

  if (!invoice) {
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const [created] = await Invoice.create(
      [
        {
          hotelId: reservation.hotelId,
          invoiceNumber,
          reservationId: reservation._id,
          stayId: stayId || null,
          guestId: reservation.guestId?._id || reservation.guestId,
          discount: reservation.discount || 0,
          status: 'issued',
        },
      ],
      opts
    );
    invoice = created;

    const unitPrice = Number(reservation.rate || 0);
    const quantity = Number(reservation.nights || 1);
    await InvoiceItem.create(
      [
        {
          hotelId: reservation.hotelId,
          invoiceId: invoice._id,
          itemType: 'room_charge',
          description: `Room Stay (${quantity} night${quantity > 1 ? 's' : ''}) — ${reservation.reservationNumber}`,
          quantity,
          unitPrice,
          totalPrice: Number((unitPrice * quantity).toFixed(2)),
          taxable: true,
          addedBy: actorId,
        },
      ],
      opts
    );

    invoice = await recalculateInvoiceTotals(invoice._id, dbSession);
  } else if (stayId && !invoice.stayId) {
    invoice.stayId = stayId;
    await invoice.save(opts);
  }

  return invoice;
};

export const listInvoices = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId };

  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.paymentStatus && query.paymentStatus !== 'all') filter.paymentStatus = query.paymentStatus;
  if (query.guestId) filter.guestId = query.guestId;
  if (query.reservationId) filter.reservationId = query.reservationId;
  if (query.search) {
    filter.invoiceNumber = new RegExp(query.search.trim(), 'i');
  }

  const [items, total] = await Promise.all([
    Invoice.find(filter)
      .populate('guestId', 'firstName lastName phone email')
      .populate('reservationId', 'reservationNumber checkInDate checkOutDate')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Invoice.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const getInvoiceById = async (actor, invoiceId) => {
  const hotelId = ensureHotelId(actor);
  const invoice = await Invoice.findById(invoiceId)
    .populate('guestId')
    .populate('reservationId')
    .populate('hotelId', 'hotelName address phone email taxSettings currency');
  if (!invoice) throw new ApiError(404, 'Invoice not found');
  if (actor.role !== 'super_admin' && String(invoice.hotelId._id || invoice.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel invoice access denied');
  }

  const items = await InvoiceItem.find({ invoiceId: invoice._id }).sort('createdAt').lean();
  return { invoice, items };
};

export const createInvoice = async (actor, { reservationId, notes = '' }) => {
  const hotelId = ensureHotelId(actor);
  const reservation = await Reservation.findOne({ _id: reservationId, hotelId });
  if (!reservation) throw new ApiError(404, 'Reservation not found in your hotel');

  const invoice = await runWithTransaction((dbSession) =>
    ensureInvoiceForReservation(reservation, null, actor._id, dbSession)
  );

  if (notes) {
    invoice.notes = notes;
    await invoice.save();
  }
  return getInvoiceById(actor, invoice._id);
};

export const addInvoiceItem = async (actor, invoiceId, payload) => {
  const { invoice } = await getInvoiceById(actor, invoiceId);
  if (invoice.status === 'cancelled') {
    throw new ApiError(400, 'Cannot add items to a cancelled invoice');
  }

  let unitPrice = Number(payload.unitPrice ?? 0);
  let description = payload.description;
  let itemType = payload.itemType || 'service';
  let taxable = payload.taxable ?? true;
  let serviceId = null;

  if (payload.serviceId) {
    const svc = await Service.findOne({
      _id: payload.serviceId,
      hotelId: invoice.hotelId._id || invoice.hotelId,
      isActive: true,
    });
    if (!svc) throw new ApiError(404, 'Selected hotel service not found or inactive');
    serviceId = svc._id;
    unitPrice = Number(svc.price); // Enforce server-side catalog price
    description = description || svc.name;
    taxable = svc.taxable;
    itemType = svc.category === 'laundry' ? 'laundry' : svc.category === 'extra_bed' ? 'extra_bed' : 'service';
  }

  const quantity = Math.max(1, Number(payload.quantity || 1));
  const totalPrice = Number((unitPrice * quantity).toFixed(2));

  await runWithTransaction(async (dbSession) => {
    const opts = dbSession ? { session: dbSession } : undefined;
    await InvoiceItem.create(
      [
        {
          hotelId: invoice.hotelId._id || invoice.hotelId,
          invoiceId: invoice._id,
          serviceId,
          itemType,
          description,
          quantity,
          unitPrice,
          totalPrice,
          taxable,
          addedBy: actor._id,
        },
      ],
      opts
    );
    await recalculateInvoiceTotals(invoice._id, dbSession);
  });

  return getInvoiceById(actor, invoice._id);
};

export const applyInvoiceDiscount = async (actor, invoiceId, discount) => {
  const { invoice } = await getInvoiceById(actor, invoiceId);
  if (invoice.status === 'cancelled') {
    throw new ApiError(400, 'Cannot discount a cancelled invoice');
  }

  await runWithTransaction(async (dbSession) => {
    const opts = dbSession ? { session: dbSession } : undefined;
    await Invoice.findByIdAndUpdate(invoice._id, { $set: { discount: Number(discount || 0) } }, opts);
    await recalculateInvoiceTotals(invoice._id, dbSession);
  });

  return getInvoiceById(actor, invoice._id);
};
