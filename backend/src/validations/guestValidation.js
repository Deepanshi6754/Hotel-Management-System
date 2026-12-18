import Joi from 'joi';

export const createGuestSchema = Joi.object({
  firstName: Joi.string().trim().min(1).max(60).required(),
  lastName: Joi.string().trim().min(1).max(60).required(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).allow('').optional(),
  phone: Joi.string().trim().min(6).max(30).required(),
  dateOfBirth: Joi.date().allow(null, '').optional(),
  gender: Joi.string().valid('male', 'female', 'other', 'prefer_not_to_say', '').optional(),
  nationality: Joi.string().trim().allow('').max(60).optional(),
  address: Joi.string().trim().allow('').max(250).optional(),
  city: Joi.string().trim().allow('').max(100).optional(),
  state: Joi.string().trim().allow('').max(100).optional(),
  country: Joi.string().trim().allow('').max(100).optional(),
  idProofType: Joi.string().valid('passport', 'national_id', 'drivers_license', 'other', '').optional(),
  idProofNumber: Joi.string().trim().allow('').max(80).optional(),
  emergencyContact: Joi.object({
    name: Joi.string().trim().allow('').max(80),
    phone: Joi.string().trim().allow('').max(30),
    relation: Joi.string().trim().allow('').max(50),
  }).optional(),
  notes: Joi.string().trim().allow('').max(1000).optional(),
});

export const updateGuestSchema = createGuestSchema.fork(
  ['firstName', 'lastName', 'phone'],
  (schema) => schema.optional()
);
