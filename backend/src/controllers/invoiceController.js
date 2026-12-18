import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  addInvoiceItem,
  applyInvoiceDiscount,
  createInvoice,
  getInvoiceById,
  listInvoices,
} from '../services/invoiceService.js';

export const invoiceController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listInvoices(req.user, req.query);
    return sendResponse(res, 200, items, 'Invoices fetched', meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const data = await getInvoiceById(req.user, req.params.id);
    return sendResponse(res, 200, data, 'Invoice fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const data = await createInvoice(req.user, req.body);
    return sendResponse(res, 201, data, 'Invoice created');
  }),
  addItem: asyncHandler(async (req, res) => {
    const data = await addInvoiceItem(req.user, req.params.id, req.body);
    return sendResponse(res, 201, data, 'Charge added to invoice');
  }),
  applyDiscount: asyncHandler(async (req, res) => {
    const data = await applyInvoiceDiscount(req.user, req.params.id, req.body.discount);
    return sendResponse(res, 200, data, 'Discount applied');
  }),
};
