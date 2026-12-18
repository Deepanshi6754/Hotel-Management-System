import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  createHousekeepingTask,
  listHousekeepingTasks,
  updateHousekeepingTask,
} from '../services/housekeepingService.js';

export const housekeepingController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listHousekeepingTasks(req.user, req.query);
    return sendResponse(res, 200, items, 'Housekeeping tasks fetched', meta);
  }),
  create: asyncHandler(async (req, res) => {
    const task = await createHousekeepingTask(req.user, req.body);
    return sendResponse(res, 201, task, 'Housekeeping task created');
  }),
  update: asyncHandler(async (req, res) => {
    const task = await updateHousekeepingTask(req.user, req.params.id, req.body);
    return sendResponse(res, 200, task, 'Housekeeping task updated');
  }),
};
