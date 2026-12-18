import AuditLog from '../models/AuditLog.js';
import { ApiError } from '../utils/responseHandler.js';
import { buildPaginationMeta, getPaginationParams } from '../utils/pagination.js';

const SENSITIVE_KEYS = new Set([
  'password',
  'accessToken',
  'refreshToken',
  'rawRefreshToken',
  'secret',
  'token',
]);

const sanitizeChanges = (obj) => {
  if (!obj || typeof obj !== 'object') return obj ?? null;
  if (Array.isArray(obj)) return obj.map(sanitizeChanges);
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(k)) continue;
    clean[k] = typeof v === 'object' && v !== null ? sanitizeChanges(v) : v;
  }
  return clean;
};

export const recordAudit = async ({
  hotelId = null,
  actor = null,
  actorRole = '',
  action,
  entity,
  entityId = '',
  changes = null,
  ipAddress = '',
}) => {
  try {
    await AuditLog.create({
      hotelId,
      actor: actor?._id || actor || null,
      actorRole: actorRole || actor?.role || '',
      action,
      entity,
      entityId: entityId ? String(entityId) : '',
      changes: sanitizeChanges(changes),
      ipAddress,
    });
  } catch {
    // Audit logging must not block primary transactional operations
  }
};

export const listAuditLogs = async (actor, query = {}) => {
  if (!actor?.hotelId && actor.role !== 'super_admin') {
    throw new ApiError(403, 'Hotel context is required');
  }
  const { page, limit, skip } = getPaginationParams(query);
  const filter = {};
  if (actor.role !== 'super_admin' || !query.allHotels) {
    filter.hotelId = actor.hotelId;
  }
  if (query.entity && query.entity !== 'all') filter.entity = query.entity;
  if (query.action) filter.action = new RegExp(query.action.trim(), 'i');
  if (query.actorId) filter.actor = query.actorId;
  if (query.startDate || query.endDate) {
    filter.createdAt = {};
    if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
    if (query.endDate) {
      const endDt = new Date(query.endDate);
      endDt.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = endDt;
    }
  }
  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ action: regex }, { entity: regex }, { entityId: regex }];
  }

  const [items, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actor', 'name email role')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  return { items, meta: buildPaginationMeta(total, page, limit) };
};
