import './jobs/expireTrials.js';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

async function start() {
  try {
    await connectDB();

    const server = app.listen(env.port, () => {
      logger.info(`AscentIQ backend running`);
      logger.info(`  -> http://localhost:${env.port}`);
      logger.info(`  -> env: ${env.nodeEnv}`);
      logger.info(`  -> CORS: ${env.corsOrigin.join(', ')}`);
    });

    const shutdown = async (signal) => {
      logger.warn(`\n${signal} received. Shutting down...`);
      server.close(async () => {
        await disconnectDB();
        logger.info('Server closed. Bye.');
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    process.on('unhandledRejection', (err) => logger.error('Unhandled rejection:', err));
    process.on('uncaughtException', (err) => {
      logger.error('Uncaught exception:', err);
      process.exit(1);
    });
  } catch (err) {
    logger.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
