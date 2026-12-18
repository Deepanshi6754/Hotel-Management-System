import Role from '../models/Role.js';
import { asyncHandler, sendResponse } from '../utils/responseHandler.js';

export const listRoles = asyncHandler(async (_req, res) => {
  const roles = await Role.find({ isSystem: true }).sort('name');
  return sendResponse(res, 200, roles, 'System roles fetched');
});
