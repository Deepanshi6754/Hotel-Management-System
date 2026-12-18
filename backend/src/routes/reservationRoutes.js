import { Router } from 'express';
import { reservationController } from '../controllers/reservationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireHotelTenant, requirePermission } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { createReservationSchema, updateReservationSchema } from '../validations/reservationValidation.js';

const router = Router();
router.use(protect, requireHotelTenant);

router.get('/availability', requirePermission('reservation.view'), reservationController.availability);
router.get('/calendar', requirePermission('reservation.view'), reservationController.calendar);

router
  .route('/')
  .get(requirePermission('reservation.view'), reservationController.list)
  .post(requirePermission('reservation.create'), validate(createReservationSchema), reservationController.create);

router
  .route('/:id')
  .get(requirePermission('reservation.view'), reservationController.getById)
  .patch(requirePermission('reservation.update'), validate(updateReservationSchema), reservationController.update);

router.patch('/:id/cancel', requirePermission('reservation.cancel'), reservationController.cancel);

export default router;
