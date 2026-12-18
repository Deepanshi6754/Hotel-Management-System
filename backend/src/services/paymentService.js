import Payment from '../models/Payment.js';
import Invoice from '../models/Invoice.js';
import Reservation from '../models/Reservation.js';
import Guest from '../models/Guest.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { runWithTransaction } from '../utils/transactionHelper.js';
import { recalculateInvoiceTotals } from './invoiceService.js';
import { createNotification } from './notificationService.js';
import { recordAudit } from './auditService.js';

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

export const recordPaymentInSession = async ({
  hotelId,
  invoiceId,
  amount,
  method = 'cash',
  transactionReference = '',
  receivedBy = null,
  notes = '',
  dbSession = null,
}) => {
  const invQuery = Invoice.findOne({ _id: invoiceId, hotelId });
  if (dbSession) invQuery.session(dbSession);
  const invoice = await invQuery;
  if (!invoice) throw new ApiError(404, 'Invoice not found in your hotel');
  if (invoice.status === 'cancelled') throw new ApiError(400, 'Cannot record payment for cancelled invoice');

  const payAmount = Number(Number(amount).toFixed(2));
  if (payAmount <= 0) throw new ApiError(400, 'Payment amount must be greater than zero');
  if (payAmount > invoice.balanceDue + 0.001) {
    throw new ApiError(
      400,
      `Payment amount (${payAmount}) cannot exceed remaining balance due (${invoice.balanceDue})`
    );
  }

  const opts = dbSession ? { session: dbSession } : undefined;
  const [payment] = await Payment.create(
    [
      {
        hotelId,
        invoiceId: invoice._id,
        reservationId: invoice.reservationId,
        guestId: invoice.guestId,
        amount: payAmount,
        method,
        transactionReference: transactionReference || `PAY-${Date.now().toString().slice(-6)}`,
        status: 'completed',
        receivedBy,
        notes,
      },
    ],
    opts
  );

  invoice.amountPaid = Number(((invoice.amountPaid || 0) + payAmount).toFixed(2));
  await invoice.save(opts);

  const updatedInvoice = await recalculateInvoiceTotals(invoice._id, dbSession);

  await Reservation.findByIdAndUpdate(
    invoice.reservationId,
    {
      $set: {
        paymentStatus:
          updatedInvoice.paymentStatus === 'paid'
            ? 'paid'
            : updatedInvoice.paymentStatus === 'partial'
            ? 'partial'
            : 'pending',
      },
    },
    opts
  );

  await Guest.findByIdAndUpdate(
    invoice.guestId,
    { $inc: { totalSpent: payAmount } },
    opts
  );

  return { payment, invoice: updatedInvoice };
};

export const recordPayment = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  const result = await runWithTransaction((dbSession) =>
    recordPaymentInSession({
      hotelId,
      invoiceId: payload.invoiceId,
      amount: payload.amount,
      method: payload.method,
      transactionReference: payload.transactionReference,
      receivedBy: actor._id,
      notes: payload.notes,
      dbSession,
    })
  );

  await createNotification({
    hotelId,
    type: 'payment',
    title: 'Payment Received',
    message: `Payment of ${result.payment.amount} received via ${result.payment.method}.`,
    metadata: { paymentId: result.payment._id, invoiceId: result.invoice._id },
  });

  await recordAudit({
    hotelId,
    actor,
    action: 'PAYMENT_RECORDED',
    entity: 'Payment',
    entityId: result.payment._id,
    changes: {
      amount: result.payment.amount,
      method: result.payment.method,
      invoiceId: result.invoice._id,
    },
  });

  return result;
};

export const listPayments = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId };

  if (query.method && query.method !== 'all') filter.method = query.method;
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.invoiceId) filter.invoiceId = query.invoiceId;
  if (query.guestId) filter.guestId = query.guestId;
  if (query.search) {
    filter.transactionReference = new RegExp(query.search.trim(), 'i');
  }

  const [items, total] = await Promise.all([
    Payment.find(filter)
      .populate('guestId', 'firstName lastName phone')
      .populate('invoiceId', 'invoiceNumber totalAmount balanceDue')
      .populate('receivedBy', 'name role')
      .sort('-paidAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Payment.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const refundPayment = async (actor, paymentId) => {
  const hotelId = ensureHotelId(actor);
  return runWithTransaction(async (dbSession) => {
    const opts = dbSession ? { session: dbSession } : undefined;
    const payQuery = Payment.findById(paymentId);
    if (dbSession) payQuery.session(dbSession);
    const payment = await payQuery;
    if (!payment) throw new ApiError(404, 'Payment not found');
    if (actor.role !== 'super_admin' && String(payment.hotelId) !== String(hotelId)) {
      throw new ApiError(403, 'Forbidden: cross-hotel access denied');
    }
    if (payment.status === 'refunded') {
      throw new ApiError(400, 'Payment has already been refunded');
    }

    payment.status = 'refunded';
    await payment.save(opts);

    const invQuery = Invoice.findById(payment.invoiceId);
    if (dbSession) invQuery.session(dbSession);
    const invoice = await invQuery;
    if (invoice) {
      invoice.amountPaid = Math.max(0, Number((invoice.amountPaid - payment.amount).toFixed(2)));
      await invoice.save(opts);
      await recalculateInvoiceTotals(invoice._id, dbSession);
    }

    await Guest.findByIdAndUpdate(
      payment.guestId,
      { $inc: { totalSpent: -payment.amount } },
      opts
    );

    await recordAudit({
      hotelId,
      actor,
      action: 'PAYMENT_REFUNDED',
      entity: 'Payment',
      entityId: payment._id,
      changes: { amount: payment.amount, invoiceId: payment.invoiceId },
    });

    return payment;
  });
};
