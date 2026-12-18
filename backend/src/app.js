import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { getDBStatus } from './config/db.js';
import { getIO } from './sockets/socket.js';
import { apiLimiter } from './middleware/rateLimitMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { sendResponse } from './utils/responseHandler.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import roleRoutes from './routes/roleRoutes.js';
import hotelRoutes from './routes/hotelRoutes.js';
import roomTypeRoutes from './routes/roomTypeRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import guestRoutes from './routes/guestRoutes.js';
import reservationRoutes from './routes/reservationRoutes.js';
import stayRoutes from './routes/stayRoutes.js';
import housekeepingRoutes from './routes/housekeepingRoutes.js';
import maintenanceRoutes from './routes/maintenanceRoutes.js';
import invoiceRoutes from './routes/invoiceRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import auditRoutes from './routes/auditRoutes.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use('/uploads', express.static('uploads'));
app.use('/api', apiLimiter);

const healthHandler = (_req, res) => {
  const db = getDBStatus();
  const io = getIO();

  return sendResponse(
    res,
    200,
    {
      status: 'ok',
      version: 'v1',
      platform: 'HotelEase HMS',
      environment: env.nodeEnv,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database: db,
      socket: {
        initialized: Boolean(io),
        connectedClients: io ? io.engine.clientsCount : 0,
      },
    },
    'HotelEase HMS API is healthy'
  );
};

const v1Router = express.Router();
v1Router.get('/health', healthHandler);
v1Router.use('/auth', authRoutes);
v1Router.use('/users', userRoutes);
v1Router.use('/roles', roleRoutes);
v1Router.use('/hotels', hotelRoutes);
v1Router.use('/room-types', roomTypeRoutes);
v1Router.use('/rooms', roomRoutes);
v1Router.use('/guests', guestRoutes);
v1Router.use('/reservations', reservationRoutes);
v1Router.use('/stays', stayRoutes);
v1Router.use('/housekeeping', housekeepingRoutes);
v1Router.use('/maintenance', maintenanceRoutes);
v1Router.use('/invoices', invoiceRoutes);
v1Router.use('/payments', paymentRoutes);
v1Router.use('/services', serviceRoutes);
v1Router.use('/reports', reportRoutes);
v1Router.use('/notifications', notificationRoutes);
v1Router.use('/customer', customerRoutes);
v1Router.use('/audit-logs', auditRoutes);

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);
app.use('/api/v1', v1Router);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
