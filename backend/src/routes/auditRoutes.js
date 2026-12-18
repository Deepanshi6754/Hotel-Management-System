import { Router } from 'express';
import { auditController } from '../controllers/auditController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';

const router = Router();
router.use(protect, requireHotelTenant);

router.get('/', requirePermission('audit.view'), auditController.list);

export default router;
