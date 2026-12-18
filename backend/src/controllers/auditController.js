import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import { listAuditLogs } from '../services/auditService.js';

export const auditController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listAuditLogs(req.user, req.query);
    return sendResponse(res, 200, items, 'Audit logs fetched', meta);
  }),
};
