import { Router } from 'express';
import { invoiceController } from '../controllers/invoiceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import {
  addInvoiceItemSchema,
  createInvoiceSchema,
  invoiceDiscountSchema,
} from '../validations/billingValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router
  .route('/')
  .get(requirePermission('payment.view'), invoiceController.list)
  .post(requirePermission('invoice.create'), validate(createInvoiceSchema), invoiceController.create);

router.get('/:id', requirePermission('payment.view'), invoiceController.getById);
router.post('/:id/items', requirePermission('invoice.create'), validate(addInvoiceItemSchema), invoiceController.addItem);
router.patch('/:id/discount', requirePermission('payment.manage'), validate(invoiceDiscountSchema), invoiceController.applyDiscount);

export default router;
