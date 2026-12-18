import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  archiveRoomType,
  createRoomType,
  getRoomTypeById,
  listRoomTypes,
  updateRoomType,
  updateRoomTypeStatus,
} from '../services/roomTypeService.js';

export const roomTypeController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listRoomTypes(req.user, req.query);
    return sendResponse(res, 200, items, 'Room types fetched', meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const rt = await getRoomTypeById(req.user, req.params.id);
    return sendResponse(res, 200, rt, 'Room type fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const rt = await createRoomType(req.user, req.body);
    return sendResponse(res, 201, rt, 'Room type created');
  }),
  update: asyncHandler(async (req, res) => {
    const rt = await updateRoomType(req.user, req.params.id, req.body);
    return sendResponse(res, 200, rt, 'Room type updated');
  }),
  updateStatus: asyncHandler(async (req, res) => {
    const rt = await updateRoomTypeStatus(req.user, req.params.id, req.body.status);
    return sendResponse(res, 200, rt, `Room type marked ${rt.status}`);
  }),
  archive: asyncHandler(async (req, res) => {
    const rt = await archiveRoomType(req.user, req.params.id);
    return sendResponse(res, 200, rt, 'Room type archived');
  }),
};
