import Joi from 'joi';
import { HOUSEKEEPING_STATUSES, ROOM_STATUSES } from '../models/Room.js';

export const createRoomTypeSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().allow('').max(1000).optional(),
  basePrice: Joi.number().min(0).required(),
  maxAdults: Joi.number().integer().min(1).max(20).default(2),
  maxChildren: Joi.number().integer().min(0).max(20).default(1),
  bedType: Joi.string().valid('single', 'double', 'queen', 'king', 'twin', 'bunk', 'suite').default('queen'),
  bedCount: Joi.number().integer().min(1).max(10).default(1),
  roomSize: Joi.number().min(0).optional(),
  amenities: Joi.array().items(Joi.string().trim()).optional(),
  images: Joi.array().items(Joi.string().trim()).optional(),
  taxCategory: Joi.string().trim().max(50).optional(),
  status: Joi.string().valid('active', 'inactive').optional(),
});

export const updateRoomTypeSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional(),
  description: Joi.string().trim().allow('').max(1000).optional(),
  basePrice: Joi.number().min(0).optional(),
  maxAdults: Joi.number().integer().min(1).max(20).optional(),
  maxChildren: Joi.number().integer().min(0).max(20).optional(),
  bedType: Joi.string().valid('single', 'double', 'queen', 'king', 'twin', 'bunk', 'suite').optional(),
  bedCount: Joi.number().integer().min(1).max(10).optional(),
  roomSize: Joi.number().min(0).optional(),
  amenities: Joi.array().items(Joi.string().trim()).optional(),
  images: Joi.array().items(Joi.string().trim()).optional(),
  taxCategory: Joi.string().trim().max(50).optional(),
  status: Joi.string().valid('active', 'inactive').optional(),
});

export const createRoomSchema = Joi.object({
  roomNumber: Joi.string().trim().min(1).max(20).uppercase().required(),
  roomTypeId: Joi.string().required(),
  floor: Joi.string().trim().max(20).default('1'),
  status: Joi.string().valid(...ROOM_STATUSES).default('available'),
  housekeepingStatus: Joi.string().valid(...HOUSEKEEPING_STATUSES).default('clean'),
  amenities: Joi.array().items(Joi.string().trim()).optional(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});

export const updateRoomSchema = Joi.object({
  roomNumber: Joi.string().trim().min(1).max(20).uppercase().optional(),
  roomTypeId: Joi.string().optional(),
  floor: Joi.string().trim().max(20).optional(),
  status: Joi.string().valid(...ROOM_STATUSES).optional(),
  housekeepingStatus: Joi.string().valid(...HOUSEKEEPING_STATUSES).optional(),
  maintenanceStatus: Joi.string().valid('none', 'minor', 'critical').optional(),
  amenities: Joi.array().items(Joi.string().trim()).optional(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});

export const roomStatusSchema = Joi.object({
  status: Joi.string().valid(...ROOM_STATUSES).optional(),
  housekeepingStatus: Joi.string().valid(...HOUSEKEEPING_STATUSES).optional(),
  maintenanceStatus: Joi.string().valid('none', 'minor', 'critical').optional(),
});

export const bulkRoomStatusSchema = Joi.object({
  roomIds: Joi.array().items(Joi.string().required()).min(1).required(),
  status: Joi.string().valid(...ROOM_STATUSES).optional(),
  housekeepingStatus: Joi.string().valid(...HOUSEKEEPING_STATUSES).optional(),
});
