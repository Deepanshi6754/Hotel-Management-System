import { Router } from 'express';
import { notificationController } from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant } from '../middleware/permissionMiddleware.js';

const router = Router();
router.use(protect, requireHotelTenant);

router.get('/', notificationController.list);
router.patch('/read-all', notificationController.markAllRead);
router.patch('/:id/read', notificationController.markRead);

export default router;
