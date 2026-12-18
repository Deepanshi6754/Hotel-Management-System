import { Router } from 'express';
import { paymentController } from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { recordPaymentSchema } from '../validations/billingValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router
  .route('/')
  .get(requirePermission('payment.view'), paymentController.list)
  .post(requirePermission('payment.manage'), validate(recordPaymentSchema), paymentController.record);

router.patch('/:id/refund', requirePermission('payment.manage'), paymentController.refund);

export default router;
