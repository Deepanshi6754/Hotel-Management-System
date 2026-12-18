import { Router } from 'express';
import { roomTypeController } from '../controllers/roomTypeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { createRoomTypeSchema, updateRoomTypeSchema } from '../validations/roomValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router
  .route('/')
  .get(requirePermission('room.view'), roomTypeController.list)
  .post(requirePermission('room.manage'), validate(createRoomTypeSchema), roomTypeController.create);

router
  .route('/:id')
  .get(requirePermission('room.view'), roomTypeController.getById)
  .patch(requirePermission('room.manage'), validate(updateRoomTypeSchema), roomTypeController.update)
  .delete(requirePermission('room.manage'), roomTypeController.archive);

router.patch('/:id/status', requirePermission('room.manage'), roomTypeController.updateStatus);

export default router;
