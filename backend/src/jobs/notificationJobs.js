import cron from 'node-cron';
import { logger } from '../utils/logger.js';
import { runReservationReminders } from './reservationReminder.js';
import { runInventoryAlertJob } from './inventoryAlert.js';

export const startScheduledJobs = () => {
  cron.schedule('*/15 * * * *', async () => {
    try {
      await runReservationReminders();
    } catch (error) {
      logger.error(`Reservation reminder job failed: ${error.message}`);
    }
  });

  cron.schedule('0 * * * *', async () => {
    try {
      await runInventoryAlertJob();
    } catch (error) {
      logger.error(`Inventory alert job failed: ${error.message}`);
    }
  });

  logger.info('Background cron jobs initialized');
};
