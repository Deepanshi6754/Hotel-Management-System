import { Router } from 'express';
import { listRoles } from '../controllers/roleController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', protect, listRoles);

export default router;
