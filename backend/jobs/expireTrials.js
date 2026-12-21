import cron from 'node-cron';
import { expireOldTrials } from '../services/subscription/subscriptionService.js';
import { logger } from '../config/logger.js';

export async function runExpireTrials() {
  try {
    const count = await expireOldTrials();
    if (count > 0) logger.info(`[cron] expired ${count} trials`);
    return count;
  } catch (e) {
    logger.error('[cron] expireTrials error: ' + e.message);
    return 0;
  }
}

// Run daily at 00:05
cron.schedule('5 0 * * *', () => {
  runExpireTrials();
});

export default runExpireTrials;
