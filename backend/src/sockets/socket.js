import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import User from '../models/User.js';
import { verifyAccessToken } from '../services/tokenService.js';
import { registerNotificationSocket } from './notificationSocket.js';

let ioInstance = null;

export const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.corsOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  ioInstance.use(async (socket, next) => {
    try {
      const authHeader = socket.handshake.headers?.authorization;
      const bearer =
        authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
      const token = socket.handshake.auth?.token || bearer;

      if (!token) {
        return next(new Error('Unauthorized: missing socket access token'));
      }

      const decoded = verifyAccessToken(token);
      const user = await User.findOne({ _id: decoded.sub, isDeleted: false }).select(
        '_id role hotelId hotelIds isActive'
      );
      if (!user || !user.isActive) {
        return next(new Error('Unauthorized: user inactive or unavailable'));
      }

      socket.user = user;
      return next();
    } catch {
      return next(new Error('Unauthorized: invalid or expired socket token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);
    if (socket.user?._id) {
      socket.join(`user:${socket.user._id}`);
    }

    socket.on('join:hotel', (payload, ack) => {
      const hotelId = typeof payload === 'object' ? payload?.hotelId : payload;
      if (!hotelId) {
        if (typeof ack === 'function') ack({ ok: false, message: 'hotelId is required' });
        return;
      }

      const user = socket.user;
      if (user?.role === 'customer') {
        const errPayload = { ok: false, message: 'Forbidden: customers cannot join staff hotel rooms' };
        socket.emit('socket:error', errPayload);
        if (typeof ack === 'function') ack(errPayload);
        return;
      }

      const allowedHotels = new Set([
        ...(user?.hotelId ? [String(user.hotelId)] : []),
        ...((user?.hotelIds || []).map((id) => String(id))),
      ]);

      if (user?.role !== 'super_admin' && !allowedHotels.has(String(hotelId))) {
        const errPayload = { ok: false, message: 'Forbidden: cross-hotel socket access denied' };
        socket.emit('socket:error', errPayload);
        if (typeof ack === 'function') ack(errPayload);
        return;
      }

      socket.join(`hotel:${hotelId}`);
      if (typeof ack === 'function') ack({ ok: true, room: `hotel:${hotelId}` });
    });

    socket.on('leave:room', (room) => {
      if (typeof room === 'string' && room.startsWith('hotel:')) {
        socket.leave(room);
      }
    });

    registerNotificationSocket(ioInstance, socket);

    socket.on('foundation:ping', (payload, ack) => {
      const response = {
        ok: true,
        socketId: socket.id,
        timestamp: new Date().toISOString(),
        echo: payload ?? null,
      };
      if (typeof ack === 'function') ack(response);
      else socket.emit('foundation:pong', response);
    });

    socket.on('disconnect', (reason) => {
      logger.debug(`Socket disconnected: ${socket.id} (${reason})`);
    });
  });

  return ioInstance;
};

export const emitToHotel = (hotelId, event, payload) => {
  if (ioInstance && hotelId) {
    ioInstance.to(`hotel:${hotelId}`).emit(event, payload);
  }
};

export const emitToUser = (userId, event, payload) => {
  if (ioInstance && userId) {
    ioInstance.to(`user:${userId}`).emit(event, payload);
  }
};

export const getIO = () => ioInstance;

export const closeSocket = async () => {
  if (ioInstance) {
    await ioInstance.close();
    ioInstance = null;
    logger.info('Socket.IO server closed');
  }
};
