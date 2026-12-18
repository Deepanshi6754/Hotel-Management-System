import { Router } from 'express';
import { housekeepingController } from '../controllers/housekeepingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { createHousekeepingSchema, updateHousekeepingSchema } from '../validations/operationsValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router
  .route('/')
  .get(requirePermission('housekeeping.view'), housekeepingController.list)
  .post(requirePermission('housekeeping.update'), validate(createHousekeepingSchema), housekeepingController.create);

router.patch('/:id', requirePermission('housekeeping.update'), validate(updateHousekeepingSchema), housekeepingController.update);

export default router;
