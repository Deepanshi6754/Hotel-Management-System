import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import { listPayments, recordPayment, refundPayment } from '../services/paymentService.js';

export const paymentController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listPayments(req.user, req.query);
    return sendResponse(res, 200, items, 'Payments fetched', meta);
  }),
  record: asyncHandler(async (req, res) => {
    const data = await recordPayment(req.user, req.body);
    return sendResponse(res, 201, data, 'Payment recorded successfully');
  }),
  refund: asyncHandler(async (req, res) => {
    const payment = await refundPayment(req.user, req.params.id);
    return sendResponse(res, 200, payment, 'Payment refunded');
  }),
};
