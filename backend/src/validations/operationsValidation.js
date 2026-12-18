import Joi from 'joi';

export const createHousekeepingSchema = Joi.object({
  roomId: Joi.string().required(),
  assignedTo: Joi.string().allow('', null).optional(),
  taskType: Joi.string().valid('daily_cleaning', 'checkout_cleaning', 'deep_clean', 'inspection', 'turndown').default('daily_cleaning'),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium'),
  notes: Joi.string().trim().allow('').max(500).optional(),
});

export const updateHousekeepingSchema = Joi.object({
  assignedTo: Joi.string().allow('', null).optional(),
  taskType: Joi.string().valid('daily_cleaning', 'checkout_cleaning', 'deep_clean', 'inspection', 'turndown').optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').optional(),
  status: Joi.string().valid('pending', 'assigned', 'in_progress', 'completed', 'inspected').optional(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});

export const createMaintenanceSchema = Joi.object({
  roomId: Joi.string().required(),
  issue: Joi.string().valid('plumbing', 'electrical', 'ac', 'furniture', 'appliance', 'other').required(),
  title: Joi.string().trim().allow('').max(140).optional(),
  description: Joi.string().trim().min(3).max(1000).required(),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical').default('medium'),
  assignedStaff: Joi.string().allow('', null).optional(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});

export const updateMaintenanceSchema = Joi.object({
  assignedStaff: Joi.string().allow('', null).optional(),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical').optional(),
  status: Joi.string().valid('reported', 'assigned', 'in_progress', 'resolved', 'closed').optional(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});
