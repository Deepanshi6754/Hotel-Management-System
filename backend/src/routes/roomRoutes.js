import { Router } from 'express';
import { roomController } from '../controllers/roomController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import {
  bulkRoomStatusSchema,
  createRoomSchema,
  roomStatusSchema,
  updateRoomSchema,
} from '../validations/roomValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router.patch('/bulk-status', requirePermission('room.manage'), validate(bulkRoomStatusSchema), roomController.bulkStatus);

router
  .route('/')
  .get(requirePermission('room.view'), roomController.list)
  .post(requirePermission('room.manage'), validate(createRoomSchema), roomController.create);

router
  .route('/:id')
  .get(requirePermission('room.view'), roomController.getById)
  .patch(requirePermission('room.manage'), validate(updateRoomSchema), roomController.update)
  .delete(requirePermission('room.manage'), roomController.archive);

router.patch('/:id/status', requirePermission('room.manage'), validate(roomStatusSchema), roomController.updateStatus);

export default router;
