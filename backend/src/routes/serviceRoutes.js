import { Router } from 'express';
import { serviceController } from '../controllers/serviceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import {
  createServiceSchema,
  updateServiceRequestSchema,
  updateServiceSchema,
} from '../validations/billingValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router
  .route('/')
  .get(requirePermission('payment.view'), serviceController.list)
  .post(requirePermission('service.manage'), validate(createServiceSchema), serviceController.create);

router
  .route('/requests')
  .get(requirePermission('payment.view'), serviceController.listRequests);

router
  .route('/requests/:id')
  .patch(requirePermission('payment.manage'), validate(updateServiceRequestSchema), serviceController.updateRequest);

router
  .route('/:id')
  .patch(requirePermission('service.manage'), validate(updateServiceSchema), serviceController.update)
  .delete(requirePermission('service.manage'), serviceController.remove);

export default router;
