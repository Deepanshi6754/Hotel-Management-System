import Joi from 'joi';

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

const addressSchema = Joi.object({
  street: Joi.string().trim().allow('').max(200),
  city: Joi.string().trim().allow('').max(100),
  state: Joi.string().trim().allow('').max(100),
  country: Joi.string().trim().allow('').max(100),
  postalCode: Joi.string().trim().allow('').max(24),
});

export const createHotelSchema = Joi.object({
  hotelName: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).allow('').optional(),
  phone: Joi.string().trim().allow('').max(24).optional(),
  hotelType: Joi.string()
    .valid('luxury', 'boutique', 'resort', 'business', 'budget', 'hostel', 'serviced_apartment', 'other')
    .optional(),
  starRating: Joi.number().integer().min(1).max(5).optional(),
  address: addressSchema.optional(),
  currency: Joi.string().trim().length(3).uppercase().optional(),
  timezone: Joi.string().trim().max(64).optional(),
});

export const updateHotelSchema = Joi.object({
  hotelName: Joi.string().trim().min(2).max(120).optional(),
  logo: Joi.string().trim().allow('').max(2048).optional(),
  description: Joi.string().trim().allow('').max(1200).optional(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).allow('').optional(),
  phone: Joi.string().trim().allow('').max(24).optional(),
  website: Joi.string().trim().uri({ allowRelative: false }).allow('').optional(),
  address: addressSchema.optional(),
  hotelType: Joi.string()
    .valid('luxury', 'boutique', 'resort', 'business', 'budget', 'hostel', 'serviced_apartment', 'other')
    .optional(),
  starRating: Joi.number().integer().min(1).max(5).optional(),
  checkInTime: Joi.string().pattern(timePattern).optional(),
  checkOutTime: Joi.string().pattern(timePattern).optional(),
  currency: Joi.string().trim().length(3).uppercase().optional(),
  timezone: Joi.string().trim().max(64).optional(),
  taxSettings: Joi.object({
    taxEnabled: Joi.boolean(),
    taxName: Joi.string().trim().max(60).allow(''),
    taxRate: Joi.number().min(0).max(100),
    taxNumber: Joi.string().trim().max(60).allow(''),
    serviceChargeEnabled: Joi.boolean(),
    serviceChargeRate: Joi.number().min(0).max(100),
  }).optional(),
  status: Joi.string().valid('active', 'inactive').optional(),
});
