import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  archiveRoom,
  bulkUpdateRoomStatus,
  createRoom,
  getRoomById,
  listRooms,
  updateRoom,
  updateRoomStatus,
} from '../services/roomService.js';

export const roomController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listRooms(req.user, req.query);
    return sendResponse(res, 200, items, 'Rooms fetched', meta);
  }),
  getById: asyncHandler(async (req, res) => {
    const room = await getRoomById(req.user, req.params.id);
    return sendResponse(res, 200, room, 'Room fetched');
  }),
  create: asyncHandler(async (req, res) => {
    const room = await createRoom(req.user, req.body);
    return sendResponse(res, 201, room, 'Room created');
  }),
  update: asyncHandler(async (req, res) => {
    const room = await updateRoom(req.user, req.params.id, req.body);
    return sendResponse(res, 200, room, 'Room updated');
  }),
  updateStatus: asyncHandler(async (req, res) => {
    const room = await updateRoomStatus(req.user, req.params.id, req.body);
    return sendResponse(res, 200, room, 'Room status updated');
  }),
  bulkStatus: asyncHandler(async (req, res) => {
    const result = await bulkUpdateRoomStatus(req.user, req.body);
    return sendResponse(res, 200, result, 'Bulk room status updated');
  }),
  archive: asyncHandler(async (req, res) => {
    const room = await archiveRoom(req.user, req.params.id);
    return sendResponse(res, 200, room, 'Room archived');
  }),
};
