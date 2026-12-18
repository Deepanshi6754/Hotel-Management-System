import { asyncHandler, sendResponse } from '../utils/responseHandler.js';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService.js';

export const notificationController = {
  list: asyncHandler(async (req, res) => {
    const { items, meta } = await listNotifications(req.user, req.query);
    return sendResponse(res, 200, items, 'Notifications fetched', meta);
  }),
  markRead: asyncHandler(async (req, res) => {
    const updated = await markNotificationRead(req.user, req.params.id);
    return sendResponse(res, 200, updated, 'Notification marked as read');
  }),
  markAllRead: asyncHandler(async (req, res) => {
    await markAllNotificationsRead(req.user);
    return sendResponse(res, 200, null, 'All notifications marked as read');
  }),
};
