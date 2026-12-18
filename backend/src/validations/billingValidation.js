import Joi from 'joi';

export const createServiceSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  category: Joi.string()
    .valid('laundry', 'airport_pickup', 'room_service', 'extra_bed', 'breakfast', 'spa', 'parking', 'other')
    .default('other'),
  description: Joi.string().trim().allow('').max(500).optional(),
  price: Joi.number().min(0).required(),
  taxable: Joi.boolean().default(true),
  isActive: Joi.boolean().default(true),
});

export const updateServiceSchema = createServiceSchema.fork(
  ['name', 'price'],
  (schema) => schema.optional()
);

export const createInvoiceSchema = Joi.object({
  reservationId: Joi.string().required(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});

export const addInvoiceItemSchema = Joi.object({
  serviceId: Joi.string().allow('', null).optional(),
  itemType: Joi.string().valid('room_charge', 'service', 'extra_bed', 'laundry', 'food', 'other').optional(),
  description: Joi.string().trim().min(1).max(200).optional(),
  quantity: Joi.number().integer().min(1).default(1),
  unitPrice: Joi.number().min(0).optional(),
  taxable: Joi.boolean().optional(),
});

export const invoiceDiscountSchema = Joi.object({
  discount: Joi.number().min(0).required(),
});

export const recordPaymentSchema = Joi.object({
  invoiceId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  method: Joi.string().valid('cash', 'card', 'upi', 'bank_transfer', 'online').default('cash'),
  transactionReference: Joi.string().trim().allow('').max(120).optional(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});

export const updateServiceRequestSchema = Joi.object({
  status: Joi.string().valid('requested', 'confirmed', 'in_progress', 'completed', 'cancelled').required(),
  notes: Joi.string().trim().allow('').max(500).optional(),
});
