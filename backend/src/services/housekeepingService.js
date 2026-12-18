import HousekeepingTask from '../models/HousekeepingTask.js';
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

export const listHousekeepingTasks = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId };

  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.priority && query.priority !== 'all') filter.priority = query.priority;
  if (query.roomId) filter.roomId = query.roomId;
  if (actor.role === 'housekeeping_staff') {
    filter.assignedTo = actor._id;
  } else if (query.assignedTo) {
    filter.assignedTo = query.assignedTo;
  }

  const [items, total] = await Promise.all([
    HousekeepingTask.find(filter)
      .populate('roomId', 'roomNumber floor status housekeepingStatus')
      .populate('assignedTo', 'name email role')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    HousekeepingTask.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const createHousekeepingTask = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  const room = await Room.findOne({ _id: payload.roomId, hotelId, isArchived: false });
  if (!room) throw new ApiError(404, 'Room not found in your hotel');

  let assignedTo = null;
  if (payload.assignedTo) {
    const staff = await User.findOne({ _id: payload.assignedTo, hotelId, isDeleted: false });
    if (!staff) throw new ApiError(404, 'Assigned staff member not found in your hotel');
    assignedTo = staff._id;
  }

  const task = await HousekeepingTask.create({
    hotelId,
    roomId: room._id,
    assignedTo,
    taskType: payload.taskType || 'daily_cleaning',
    priority: payload.priority || 'medium',
    status: assignedTo ? 'assigned' : 'pending',
    notes: payload.notes || '',
    createdBy: actor._id,
  });

  const populated = await task.populate([
    { path: 'roomId', select: 'roomNumber floor status housekeepingStatus' },
    { path: 'assignedTo', select: 'name email role' },
  ]);

  emitToHotel(hotelId, 'housekeeping:updated', populated);
  if (assignedTo) {
    await createNotification({
      hotelId,
      recipientId: assignedTo,
      type: 'housekeeping',
      title: 'Housekeeping Task Assigned',
      message: `Room ${room.roomNumber} (${task.taskType.replace('_', ' ')}) assigned.`,
      metadata: { taskId: task._id, roomId: room._id },
    });
  }

  return populated;
};

export const updateHousekeepingTask = async (actor, taskId, payload) => {
  const hotelId = ensureHotelId(actor);
  const task = await HousekeepingTask.findById(taskId);
  if (!task) throw new ApiError(404, 'Housekeeping task not found');
  if (actor.role !== 'super_admin' && String(task.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }

  if (payload.assignedTo !== undefined) {
    if (payload.assignedTo) {
      const staff = await User.findOne({ _id: payload.assignedTo, hotelId: task.hotelId, isDeleted: false });
      if (!staff) throw new ApiError(404, 'Staff user not found in your hotel');
      task.assignedTo = staff._id;
      if (task.status === 'pending') task.status = 'assigned';
    } else {
      task.assignedTo = null;
    }
  }
  if (payload.priority) task.priority = payload.priority;
  if (payload.taskType) task.taskType = payload.taskType;
  if (payload.notes !== undefined) task.notes = payload.notes;

  if (payload.status) {
    task.status = payload.status;
    if (['completed', 'inspected'].includes(payload.status)) {
      task.completedAt = new Date();
    }

    const room = await Room.findById(task.roomId);
    if (room) {
      if (payload.status === 'in_progress') {
        room.housekeepingStatus = 'cleaning';
        if (room.status !== 'occupied') room.status = 'cleaning';
      } else if (payload.status === 'completed') {
        room.housekeepingStatus = 'clean';
        if (['cleaning', 'dirty'].includes(room.status)) room.status = 'available';
      } else if (payload.status === 'inspected') {
        room.housekeepingStatus = 'ready';
        if (['cleaning', 'dirty'].includes(room.status)) room.status = 'available';
      }
      await room.save();
      emitToHotel(task.hotelId, 'room:updated', room);
    }
  }

  await task.save();
  const populated = await task.populate([
    { path: 'roomId', select: 'roomNumber floor status housekeepingStatus' },
    { path: 'assignedTo', select: 'name email role' },
  ]);

  emitToHotel(task.hotelId, 'housekeeping:updated', populated);
  return populated;
};
