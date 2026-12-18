import MaintenanceRequest from '../models/MaintenanceRequest.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { emitToHotel } from '../sockets/socket.js';
import { createNotification } from './notificationService.js';

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

export const listMaintenanceRequests = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId };

  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.priority && query.priority !== 'all') filter.priority = query.priority;
  if (query.issue && query.issue !== 'all') filter.issue = query.issue;
  if (query.roomId) filter.roomId = query.roomId;

  const [items, total] = await Promise.all([
    MaintenanceRequest.find(filter)
      .populate('roomId', 'roomNumber floor status maintenanceStatus')
      .populate('assignedStaff', 'name email role')
      .populate('reportedBy', 'name role')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    MaintenanceRequest.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const createMaintenanceRequest = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  const room = await Room.findOne({ _id: payload.roomId, hotelId, isArchived: false });
  if (!room) throw new ApiError(404, 'Room not found in your hotel');

  let assignedStaff = null;
  if (payload.assignedStaff) {
    const staff = await User.findOne({ _id: payload.assignedStaff, hotelId, isDeleted: false });
    if (!staff) throw new ApiError(404, 'Assigned staff not found in your hotel');
    assignedStaff = staff._id;
  }

  const reqDoc = await MaintenanceRequest.create({
    hotelId,
    roomId: room._id,
    issue: payload.issue || 'other',
    title: payload.title || `${payload.issue || 'Maintenance'} issue in Room ${room.roomNumber}`,
    description: payload.description,
    priority: payload.priority || 'medium',
    assignedStaff,
    status: assignedStaff ? 'assigned' : 'reported',
    notes: payload.notes || '',
    reportedBy: actor._id,
  });

  if (reqDoc.priority === 'critical' || reqDoc.priority === 'high') {
    room.maintenanceStatus = reqDoc.priority === 'critical' ? 'critical' : 'minor';
    if (reqDoc.priority === 'critical' && room.status !== 'occupied') {
      room.status = 'maintenance';
    }
    await room.save();
    emitToHotel(hotelId, 'room:updated', room);
  } else if (room.maintenanceStatus === 'none') {
    room.maintenanceStatus = 'minor';
    await room.save();
  }

  const populated = await reqDoc.populate([
    { path: 'roomId', select: 'roomNumber floor status maintenanceStatus' },
    { path: 'assignedStaff', select: 'name email role' },
  ]);

  emitToHotel(hotelId, 'maintenance:updated', populated);
  await createNotification({
    hotelId,
    type: 'maintenance',
    title: 'Maintenance Issue Reported',
    message: `Room ${room.roomNumber}: ${reqDoc.issue} (${reqDoc.priority}).`,
    metadata: { maintenanceId: reqDoc._id, roomId: room._id },
  });

  return populated;
};

export const updateMaintenanceRequest = async (actor, id, payload) => {
  const hotelId = ensureHotelId(actor);
  const reqDoc = await MaintenanceRequest.findById(id);
  if (!reqDoc) throw new ApiError(404, 'Maintenance request not found');
  if (actor.role !== 'super_admin' && String(reqDoc.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }

  if (payload.assignedStaff !== undefined) {
    if (payload.assignedStaff) {
      const staff = await User.findOne({ _id: payload.assignedStaff, hotelId: reqDoc.hotelId, isDeleted: false });
      if (!staff) throw new ApiError(404, 'Assigned staff not found in your hotel');
      reqDoc.assignedStaff = staff._id;
      if (reqDoc.status === 'reported') reqDoc.status = 'assigned';
    } else {
      reqDoc.assignedStaff = null;
    }
  }

  if (payload.priority) reqDoc.priority = payload.priority;
  if (payload.notes !== undefined) reqDoc.notes = payload.notes;
  if (payload.status) {
    reqDoc.status = payload.status;
    if (['resolved', 'closed'].includes(payload.status)) {
      reqDoc.resolvedAt = new Date();
    }
  }

  await reqDoc.save();

  // Re-evaluate room maintenance status based on remaining open tickets
  const openTickets = await MaintenanceRequest.find({
    hotelId: reqDoc.hotelId,
    roomId: reqDoc.roomId,
    status: { $nin: ['resolved', 'closed'] },
  });
  const room = await Room.findById(reqDoc.roomId);
  if (room) {
    const hasCritical = openTickets.some((t) => t.priority === 'critical');
    room.maintenanceStatus = hasCritical ? 'critical' : openTickets.length ? 'minor' : 'none';
    if (!hasCritical && room.status === 'maintenance') {
      room.status = room.housekeepingStatus === 'dirty' ? 'cleaning' : 'available';
    }
    await room.save();
    emitToHotel(reqDoc.hotelId, 'room:updated', room);
  }

  const populated = await reqDoc.populate([
    { path: 'roomId', select: 'roomNumber floor status maintenanceStatus' },
    { path: 'assignedStaff', select: 'name email role' },
  ]);

  emitToHotel(reqDoc.hotelId, 'maintenance:updated', populated);
  return populated;
};
