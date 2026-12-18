import { Router } from 'express';
import { stayController } from '../controllers/stayController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { checkInSchema, checkOutSchema } from '../validations/reservationValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router.get('/', requirePermission('reservation.view'), stayController.list);
router.post('/check-in', requirePermission('reservation.update'), validate(checkInSchema), stayController.checkIn);
router.post('/check-out', requirePermission('reservation.update'), validate(checkOutSchema), stayController.checkOut);
router.get('/:id', requirePermission('reservation.view'), stayController.getById);

export default router;
