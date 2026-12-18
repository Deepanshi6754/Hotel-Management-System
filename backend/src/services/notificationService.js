import Notification from '../models/Notification.js';
import { emitToHotel, emitToUser } from '../sockets/socket.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { ApiError } from '../utils/responseHandler.js';

export const createNotification = async ({
  hotelId,
  recipientId = null,
  type = 'system',
  title,
  message,
  metadata = null,
  customerOnly = false,
}) => {
  const notif = await Notification.create({
    hotelId,
    recipientId,
    type,
    title,
    message,
    metadata,
  });
  if (recipientId) {
    emitToUser(recipientId, 'notification:new', notif);
  }
  if (!customerOnly) {
    emitToHotel(hotelId, 'notification:new', notif);
  }
  return notif;
};

export const listNotifications = async (actor, query = {}) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId: actor.hotelId };
  if (query.unreadOnly === 'true') filter.isRead = false;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort('-createdAt').skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ hotelId: actor.hotelId, isRead: false }),
  ]);

  return {
    items,
    meta: { ...buildPaginationMeta(total, page, limit), unreadCount },
  };
};

export const markNotificationRead = async (actor, id) => {
  const updated = await Notification.findOneAndUpdate(
    { _id: id, hotelId: actor.hotelId },
    { $set: { isRead: true } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'Notification not found');
  return updated;
};

export const markAllNotificationsRead = async (actor) => {
  await Notification.updateMany(
    { hotelId: actor.hotelId, isRead: false },
    { $set: { isRead: true } }
  );
};
