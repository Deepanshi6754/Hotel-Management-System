import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { initSocket, closeSocket } from './sockets/socket.js';
import { seedSystemRbac } from './utils/rbacSeed.js';
import { logger } from './utils/logger.js';

let server;

const shutdown = async (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  try {
    await closeSocket();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
      logger.info('HTTP server closed');
    }
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    logger.error(`Error during graceful shutdown: ${error.message}`);
    process.exit(1);
  }
};

const startServer = async () => {
  server = http.createServer(app);
  initSocket(server);

  server.listen(env.port, () => {
    logger.info(`Backend server listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  try {
    await connectDB();
    await seedSystemRbac();
    logger.info('System RBAC roles and permissions seeded');
  } catch (error) {
    logger.warn(`Running without active MongoDB connection: ${error.message}`);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Rejection: ${reason}`);
});
process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.message}`);
  shutdown('uncaughtException');
});

startServer();
