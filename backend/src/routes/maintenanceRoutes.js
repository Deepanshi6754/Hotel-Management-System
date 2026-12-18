import { Router } from 'express';
import { maintenanceController } from '../controllers/maintenanceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { createMaintenanceSchema, updateMaintenanceSchema } from '../validations/operationsValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router
  .route('/')
  .get(requirePermission('maintenance.view'), maintenanceController.list)
  .post(requirePermission('maintenance.manage'), validate(createMaintenanceSchema), maintenanceController.create);

router.patch('/:id', requirePermission('maintenance.manage'), validate(updateMaintenanceSchema), maintenanceController.update);

export default router;
