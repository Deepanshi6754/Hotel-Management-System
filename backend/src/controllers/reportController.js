import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import { getComprehensiveAnalytics, getDashboardReport } from '../services/reportService.js';

export const reportController = {
  dashboard: asyncHandler(async (req, res) => {
    const data = await getDashboardReport(req.user);
    return sendResponse(res, 200, data, 'Dashboard metrics fetched');
  }),
  analytics: asyncHandler(async (req, res) => {
    const data = await getComprehensiveAnalytics(req.user, req.query);
    return sendResponse(res, 200, data, 'Hotel reports fetched');
  }),
};
