import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  createHotelStaffUser,
  getHotelUserById,
  listHotelUsers,
  updateHotelStaffUser,
} from '../services/userService.js';

export const userController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listHotelUsers(req.user, req.query);
    return sendResponse(res, 200, items, 'Staff users fetched', meta);
  }),

  create: asyncHandler(async (req, res) => {
    const user = await createHotelStaffUser(req.user, req.body);
    return sendResponse(res, 201, user, 'Staff user created');
  }),

  getById: asyncHandler(async (req, res) => {
    const user = await getHotelUserById(req.user, req.params.id);
    return sendResponse(res, 200, user, 'User fetched');
  }),

  update: asyncHandler(async (req, res) => {
    const user = await updateHotelStaffUser(req.user, req.params.id, req.body);
    return sendResponse(res, 200, user, 'User updated');
  }),
};
