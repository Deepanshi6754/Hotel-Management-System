import { Router } from 'express';
import { guestController } from '../controllers/guestController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { createGuestSchema, updateGuestSchema } from '../validations/guestValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router
  .route('/')
  .get(requirePermission('guest.view'), guestController.list)
  .post(requirePermission('guest.manage'), validate(createGuestSchema), guestController.create);

router
  .route('/:id')
  .get(requirePermission('guest.view'), guestController.getById)
  .patch(requirePermission('guest.manage'), validate(updateGuestSchema), guestController.update)
  .delete(requirePermission('guest.manage'), guestController.archive);

export default router;
