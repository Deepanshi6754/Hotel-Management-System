import Service from '../models/Service.js';
import ServiceRequest from '../models/ServiceRequest.js';
import { ApiError } from '../utils/responseHandler.js';
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js';
import { createNotification } from './notificationService.js';
import { recordAudit } from './auditService.js';

const ensureHotelId = (actor) => {
  if (!actor?.hotelId) throw new ApiError(403, 'Hotel context is required');
  return actor.hotelId;
};

export const listServices = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId };

  if (query.category && query.category !== 'all') filter.category = query.category;
  if (query.isActive !== undefined && query.isActive !== '') {
    filter.isActive = query.isActive === 'true' || query.isActive === true;
  }
  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  const [items, total] = await Promise.all([
    Service.find(filter).sort('category name').skip(skip).limit(limit).lean(),
    Service.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const createService = async (actor, payload) => {
  const hotelId = ensureHotelId(actor);
  return Service.create({ ...payload, hotelId });
};

export const updateService = async (actor, id, payload) => {
  const hotelId = ensureHotelId(actor);
  const svc = await Service.findById(id);
  if (!svc) throw new ApiError(404, 'Service not found');
  if (actor.role !== 'super_admin' && String(svc.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }
  Object.assign(svc, payload);
  await svc.save();
  return svc;
};

export const deleteService = async (actor, id) => {
  const hotelId = ensureHotelId(actor);
  const svc = await Service.findById(id);
  if (!svc) throw new ApiError(404, 'Service not found');
  if (actor.role !== 'super_admin' && String(svc.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }
  svc.isActive = false;
  await svc.save();
  return svc;
};

export const listServiceRequests = async (actor, query = {}) => {
  const hotelId = ensureHotelId(actor);
  const { page, limit, skip } = getPaginationParams(query);
  const filter = { hotelId };

  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ serviceName: regex }, { notes: regex }];
  }

  const [items, total] = await Promise.all([
    ServiceRequest.find(filter)
      .populate('guestId', 'firstName lastName phone')
      .populate('reservationId', 'reservationNumber')
      .populate('serviceId', 'name category')
      .populate({
        path: 'stayId',
        select: 'roomId status',
        populate: { path: 'roomId', select: 'roomNumber floor' },
      })
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    ServiceRequest.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const updateServiceRequestStatus = async (actor, id, { status, notes }) => {
  const hotelId = ensureHotelId(actor);
  const reqDoc = await ServiceRequest.findById(id);
  if (!reqDoc) throw new ApiError(404, 'Service request not found');
  if (actor.role !== 'super_admin' && String(reqDoc.hotelId) !== String(hotelId)) {
    throw new ApiError(403, 'Forbidden: cross-hotel access denied');
  }

  const prevStatus = reqDoc.status;
  reqDoc.status = status;
  if (notes !== undefined) reqDoc.notes = notes;
  await reqDoc.save();

  await recordAudit({
    hotelId: reqDoc.hotelId,
    actor,
    action: 'SERVICE_REQUEST_UPDATED',
    entity: 'ServiceRequest',
    entityId: reqDoc._id,
    changes: { serviceName: reqDoc.serviceName, from: prevStatus, to: status },
  });

  if (reqDoc.userId) {
    await createNotification({
      hotelId: reqDoc.hotelId,
      recipientId: reqDoc.userId,
      type: 'system',
      title: 'Service Request Update',
      message: `Your request for ${reqDoc.serviceName} is now "${status.replace('_', ' ')}".`,
      metadata: { serviceRequestId: reqDoc._id, status },
      customerOnly: true,
    });
  }

  return ServiceRequest.findById(reqDoc._id)
    .populate('guestId', 'firstName lastName phone')
    .populate('reservationId', 'reservationNumber')
    .populate('serviceId', 'name category')
    .populate({
      path: 'stayId',
      select: 'roomId status',
      populate: { path: 'roomId', select: 'roomNumber floor' },
    })
    .lean();
};
