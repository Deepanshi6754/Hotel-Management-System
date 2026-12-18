import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  checkInGuest,
  checkOutGuest,
  getStayById,
  listStays,
} from '../services/stayService.js';

export const stayController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listStays(req.user, req.query);
    return sendResponse(res, 200, items, 'Stays fetched', meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const stay = await getStayById(req.user, req.params.id);
    return sendResponse(res, 200, stay, 'Stay fetched');
  }),
  checkIn: asyncHandler(async (req, res) => {
    const data = await checkInGuest(req.user, req.body);
    return sendResponse(res, 201, data, 'Guest checked in successfully');
  }),
  checkOut: asyncHandler(async (req, res) => {
    const data = await checkOutGuest(req.user, req.body);
    return sendResponse(res, 200, data, 'Guest checked out and room sent to housekeeping');
  }),
};
