import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  createService,
  deleteService,
  listServiceRequests,
  listServices,
  updateService,
  updateServiceRequestStatus,
} from '../services/serviceCatalogService.js';

export const serviceController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listServices(req.user, req.query);
    return sendResponse(res, 200, items, 'Services fetched', meta);
  }),
  create: asyncHandler(async (req, res) => {
    const svc = await createService(req.user, req.body);
    return sendResponse(res, 201, svc, 'Service created');
  }),
  update: asyncHandler(async (req, res) => {
    const svc = await updateService(req.user, req.params.id, req.body);
    return sendResponse(res, 200, svc, 'Service updated');
  }),
  remove: asyncHandler(async (req, res) => {
    const svc = await deleteService(req.user, req.params.id);
    return sendResponse(res, 200, svc, 'Service deactivated');
  }),
  listRequests: asyncHandler(async (req, res) => {
    const { items, meta } = await listServiceRequests(req.user, req.query);
    return sendResponse(res, 200, items, 'Service requests fetched', meta);
  }),
  updateRequest: asyncHandler(async (req, res) => {
    const updated = await updateServiceRequestStatus(req.user, req.params.id, req.body);
    return sendResponse(res, 200, updated, 'Service request updated');
  }),
};
