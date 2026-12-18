import Joi from 'joi';

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).required(),
  phone: Joi.string().trim().min(6).max(24).required(),
  password: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Passwords do not match',
  }),
  hotelName: Joi.string().trim().min(2).max(120).required(),
  acceptTerms: Joi.boolean().valid(true).required().messages({
    'any.only': 'You must accept the terms and conditions',
  }),
});

export const registerCustomerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).required(),
  phone: Joi.string().trim().min(6).max(24).required(),
  password: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Passwords do not match',
  }),
  acceptTerms: Joi.boolean().valid(true).required().messages({
    'any.only': 'You must accept the terms and conditions',
  }),
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email({ tlds: { allow: false } }).required(),
  password: Joi.string().required(),
  rememberMe: Joi.boolean().optional(),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().trim().email({ tlds: { allow: false } }).required(),
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().trim().required(),
  password: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Passwords do not match',
  }),
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Passwords do not match',
  }),
});

export const verifyEmailSchema = Joi.object({
  token: Joi.string().trim().required(),
});

export const resendVerificationSchema = Joi.object({
  email: Joi.string().trim().email({ tlds: { allow: false } }).required(),
});

export const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).optional(),
  phone: Joi.string().trim().allow('').max(24).optional(),
});

export const updateAvatarSchema = Joi.object({
  avatar: Joi.string().trim().max(2048).allow('').optional(),
});

export const createStaffUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).required(),
  phone: Joi.string().trim().allow('').max(24).optional(),
  password: Joi.string().min(8).max(128).required(),
  role: Joi.string()
    .valid(
      'general_manager',
      'front_desk',
      'reservation_manager',
      'housekeeping_manager',
      'housekeeping_staff',
      'accountant',
      'maintenance_staff'
    )
    .required(),
  permissions: Joi.array().items(Joi.string()).optional(),
});

export const updateStaffUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).optional(),
  phone: Joi.string().trim().allow('').max(24).optional(),
  role: Joi.string()
    .valid(
      'general_manager',
      'front_desk',
      'reservation_manager',
      'housekeeping_manager',
      'housekeeping_staff',
      'accountant',
      'maintenance_staff'
    )
    .optional(),
  isActive: Joi.boolean().optional(),
  permissions: Joi.array().items(Joi.string()).optional(),
});
