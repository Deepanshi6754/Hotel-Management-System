import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  archiveGuest,
  createGuest,
  getGuestProfileWithHistory,
  listGuests,
  updateGuest,
} from '../services/guestService.js';

export const guestController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listGuests(req.user, req.query);
    return sendResponse(res, 200, items, 'Guests fetched', meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const data = await getGuestProfileWithHistory(req.user, req.params.id);
    return sendResponse(res, 200, data, 'Guest profile and history fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const guest = await createGuest(req.user, req.body);
    return sendResponse(res, 201, guest, 'Guest profile created');
  }),
  update: asyncHandler(async (req, res) => {
    const guest = await updateGuest(req.user, req.params.id, req.body);
    return sendResponse(res, 200, guest, 'Guest profile updated');
  }),
  archive: asyncHandler(async (req, res) => {
    const guest = await archiveGuest(req.user, req.params.id);
    return sendResponse(res, 200, guest, 'Guest archived safely');
  }),
};
