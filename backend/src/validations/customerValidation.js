import Joi from 'joi';

export const customerAvailabilitySchema = Joi.object({
  hotelId: Joi.string().required(),
  checkInDate: Joi.date().required(),
  checkOutDate: Joi.date().required(),
  roomTypeId: Joi.string().allow('', null).optional(),
  guests: Joi.number().integer().min(1).max(20).optional(),
});

export const customerCreateBookingSchema = Joi.object({
  hotelId: Joi.string().required(),
  roomTypeId: Joi.string().required(),
  roomId: Joi.string().allow('', null).optional(),
  checkInDate: Joi.date().required(),
  checkOutDate: Joi.date().required(),
  adults: Joi.number().integer().min(1).max(20).default(1),
  children: Joi.number().integer().min(0).max(20).default(0),
  specialRequests: Joi.string().trim().allow('').max(1000).optional(),
  idProofType: Joi.string().valid('passport', 'national_id', 'drivers_license', 'other', '').optional(),
  idProofNumber: Joi.string().trim().allow('').max(80).optional(),
});

export const customerCancelBookingSchema = Joi.object({
  reason: Joi.string().trim().allow('').max(500).optional(),
});

export const customerServiceRequestSchema = Joi.object({
  stayId: Joi.string().allow('', null).optional(),
  serviceId: Joi.string().required(),
  quantity: Joi.number().integer().min(1).max(20).default(1),
  notes: Joi.string().trim().allow('').max(500).optional(),
});

export const customerPaymentSchema = Joi.object({
  invoiceId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  method: Joi.string().valid('upi', 'bank_transfer', 'online', 'card', 'cash').default('online'),
  transactionReference: Joi.string().trim().allow('').max(120).optional(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});
