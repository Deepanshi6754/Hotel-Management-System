import Joi from 'joi';

export const createReservationSchema = Joi.object({
  guestId: Joi.string().required(),
  roomTypeId: Joi.string().required(),
  roomId: Joi.string().allow('', null).optional(),
  checkInDate: Joi.date().required(),
  checkOutDate: Joi.date().required(),
  adults: Joi.number().integer().min(1).max(20).default(1),
  children: Joi.number().integer().min(0).max(20).default(0),
  discount: Joi.number().min(0).default(0),
  reservationStatus: Joi.string().valid('pending', 'confirmed').optional(),
  specialRequests: Joi.string().trim().allow('').max(1000).optional(),
  bookingSource: Joi.string().valid('direct', 'website', 'walk_in', 'ota', 'corporate', 'phone').optional(),
});

export const updateReservationSchema = Joi.object({
  roomTypeId: Joi.string().optional(),
  roomId: Joi.string().allow('', null).optional(),
  checkInDate: Joi.date().optional(),
  checkOutDate: Joi.date().optional(),
  adults: Joi.number().integer().min(1).max(20).optional(),
  children: Joi.number().integer().min(0).max(20).optional(),
  discount: Joi.number().min(0).optional(),
  reservationStatus: Joi.string().valid('pending', 'confirmed', 'no_show').optional(),
  specialRequests: Joi.string().trim().allow('').max(1000).optional(),
  bookingSource: Joi.string().valid('direct', 'website', 'walk_in', 'ota', 'corporate', 'phone').optional(),
});

export const checkInSchema = Joi.object({
  reservationId: Joi.string().required(),
  roomId: Joi.string().allow('', null).optional(),
  idVerified: Joi.boolean().default(true),
  idProofType: Joi.string().trim().allow('').optional(),
  idProofNumber: Joi.string().trim().allow('').optional(),
  depositAmount: Joi.number().min(0).default(0),
  depositMethod: Joi.string().valid('cash', 'card', 'upi', 'bank_transfer', 'online').default('cash'),
  notes: Joi.string().trim().allow('').max(500).optional(),
});

export const checkOutSchema = Joi.object({
  stayId: Joi.string().allow('', null).optional(),
  reservationId: Joi.string().allow('', null).optional(),
  discount: Joi.number().min(0).optional(),
  paymentAmount: Joi.number().min(0).default(0),
  paymentMethod: Joi.string().valid('cash', 'card', 'upi', 'bank_transfer', 'online').default('cash'),
  transactionReference: Joi.string().trim().allow('').max(120).optional(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});
