import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { getMemoryAccessToken } from '../services/api';

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/api\/v1\/?$/, '')
    : 'http://localhost:5000');

export const useSocket = ({ hotelId, userId, handlers = {}, autoConnect = true } = {}) => {
  const socketRef = useRef(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const [connected, setConnected] = useState(false);
  const [socketId, setSocketId] = useState(null);

  useEffect(() => {
    const token = getMemoryAccessToken();
    if (!autoConnect || !token) return undefined;

    const socket = io(SOCKET_URL, {
      auth: { token },
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    const handleConnect = () => {
      setConnected(true);
      setSocketId(socket.id);
      if (hotelId) socket.emit('join:hotel', hotelId);
      if (userId) socket.emit('notifications:join', userId);
    };

    const handleDisconnect = () => {
      setConnected(false);
      setSocketId(null);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    const events = [
      'room:updated',
      'room:bulkUpdated',
      'reservation:created',
      'reservation:updated',
      'housekeeping:updated',
      'maintenance:updated',
      'notification:new',
    ];
    events.forEach((ev) => {
      socket.on(ev, (payload) => handlersRef.current?.[ev]?.(payload));
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [autoConnect, hotelId, userId]);

  const sendPing = useCallback((payload = { source: 'hotelease-client' }) => {
    return new Promise((resolve) => {
      if (!socketRef.current?.connected) {
        resolve(null);
        return;
      }
      socketRef.current.emit('foundation:ping', payload, (ack) => resolve(ack));
    });
  }, []);

  return { socket: socketRef.current, connected, socketId, sendPing };
};
