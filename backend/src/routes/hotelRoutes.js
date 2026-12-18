import { Router } from 'express';
import { hotelController } from '../controllers/hotelController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { createHotelSchema, updateHotelSchema } from '../validations/hotelValidation.js';

const router = Router();

router.use(protect, requireHotelTenant);

router.get('/', requirePermission('hotel.view'), hotelController.list);
router.post(
  '/',
  authorizeRoles('super_admin', 'hotel_owner'),
  requirePermission('hotel.update'),
  validate(createHotelSchema),
  hotelController.create
);
router.patch('/switch/:hotelId', requirePermission('hotel.view'), hotelController.switchHotel);

router.get('/current', requirePermission('hotel.view'), hotelController.getCurrent);
router.patch(
  '/current',
  authorizeRoles('super_admin', 'hotel_owner', 'general_manager'),
  requirePermission('hotel.update'),
  validate(updateHotelSchema),
  hotelController.updateCurrent
);
router.patch(
  '/current/logo',
  authorizeRoles('super_admin', 'hotel_owner', 'general_manager'),
  requirePermission('hotel.update'),
  upload.single('logo'),
  hotelController.updateLogo
);

export default router;
