import { Router } from 'express';
import { userController } from '../controllers/userController.js';
import profileRoutes from './profileRoutes.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { createStaffUserSchema, updateStaffUserSchema } from '../validations/authValidation.js';

const router = Router();

router.use('/profile', profileRoutes);

router.use(protect, requireHotelTenant);

router
  .route('/')
  .get(requirePermission('users.view'), userController.list)
  .post(requirePermission('users.create'), validate(createStaffUserSchema), userController.create);

router
  .route('/:id')
  .get(requirePermission('users.view'), userController.getById)
  .patch(requirePermission('users.update'), validate(updateStaffUserSchema), userController.update);

export default router;
