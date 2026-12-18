import { Router } from 'express';
import { getProfile, updateAvatar, updateProfile } from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { updateAvatarSchema, updateProfileSchema } from '../validations/authValidation.js';

const router = Router();

router.use(protect);

router.get('/', getProfile);
router.patch('/', validate(updateProfileSchema), updateProfile);
router.patch('/avatar', upload.single('avatar'), validate(updateAvatarSchema), updateAvatar);

export default router;
