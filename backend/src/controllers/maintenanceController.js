import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  createMaintenanceRequest,
  listMaintenanceRequests,
  updateMaintenanceRequest,
} from '../services/maintenanceService.js';

export const maintenanceController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listMaintenanceRequests(req.user, req.query);
    return sendResponse(res, 200, items, 'Maintenance requests fetched', meta);
  }),
  create: asyncHandler(async (req, res) => {
    const ticket = await createMaintenanceRequest(req.user, req.body);
    return sendResponse(res, 201, ticket, 'Maintenance ticket reported');
  }),
  update: asyncHandler(async (req, res) => {
    const ticket = await updateMaintenanceRequest(req.user, req.params.id, req.body);
    return sendResponse(res, 200, ticket, 'Maintenance ticket updated');
  }),
};
