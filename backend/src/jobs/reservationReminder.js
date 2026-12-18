import Reservation from '../models/Reservation.js';
import { createNotification } from '../services/notificationService.js';

export const runReservationReminders = async () => {
  const now = new Date();
  const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const upcoming = await Reservation.find({
    reservationStatus: 'confirmed',
    checkInDate: { $gte: now, $lte: next24Hours },
  }).populate('guestId', 'firstName lastName');

  for (const reservation of upcoming) {
    const guestName = reservation.guestId
      ? `${reservation.guestId.firstName || ''} ${reservation.guestId.lastName || ''}`.trim()
      : 'Guest';
    await createNotification({
      hotelId: reservation.hotelId,
      type: 'reservation',
      title: 'Upcoming Check-In',
      message: `${guestName} (${reservation.reservationNumber}) scheduled for check-in.`,
      metadata: { reservationId: reservation._id },
    });
  }
};
