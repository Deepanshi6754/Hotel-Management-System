import { Router } from 'express';
import { reportController } from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';

const router = Router();
router.use(protect, requireHotelTenant);

router.get('/dashboard', requirePermission('dashboard.view'), reportController.dashboard);
router.get('/analytics', requirePermission('reports.view'), reportController.analytics);

export default router;
