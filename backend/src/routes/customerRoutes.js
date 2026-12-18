import { Router } from 'express';
import { customerController } from '../controllers/customerController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/permissionMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import {
  customerAvailabilitySchema,
  customerCancelBookingSchema,
  customerCreateBookingSchema,
  customerPaymentSchema,
  customerServiceRequestSchema,
} from '../validations/customerValidation.js';

const router = Router();

router.use(protect, requireRole('customer'));

router.get('/dashboard', customerController.dashboard);
router.get('/hotels', customerController.hotels);
router.get('/rooms', customerController.rooms);
router.get('/rooms/:roomTypeId', customerController.roomDetails);
router.get('/availability', validate(customerAvailabilitySchema, 'query'), customerController.availability);

router
  .route('/bookings')
  .get(customerController.listBookings)
  .post(validate(customerCreateBookingSchema), customerController.createBooking);

router.get('/bookings/:id', customerController.getBookingById);
router.patch('/bookings/:id/cancel', validate(customerCancelBookingSchema), customerController.cancelBooking);

router.get('/stays/active', customerController.activeStay);

router.get('/services', customerController.listServices);
router.post('/services/request', validate(customerServiceRequestSchema), customerController.requestService);

router.get('/invoices', customerController.listInvoices);
router.get('/invoices/:id', customerController.getInvoiceById);

router
  .route('/payments')
  .get(customerController.listPayments)
  .post(validate(customerPaymentSchema), customerController.recordPayment);

router.get('/notifications', customerController.listNotifications);
router.patch('/notifications/read-all', customerController.markAllNotificationsRead);
router.patch('/notifications/:id/read', customerController.markNotificationRead);

export default router;
