const cron = require('node-cron');
const logger = require('../config/logger');
const { Room } = require('../collections');

let isRunning = false;

const autoCheckoutExpiredOnlineCheckins = async () => {
  if (isRunning) {
    return;
  }
  isRunning = true;
  try {
    const result = await Room.autoCheckoutExpiredOnlineCheckins();
    if (result && result.count !== undefined) {
      logger.info(`Auto-checkout: processed ${result.count} check-ins`);
    }
  } catch (error) {
    logger.error(`Auto-checkout error: ${error?.message || error}`);
  } finally {
    isRunning = false;
  }
};

const startAutoCheckoutJob = () => {
  // Run every 10 minutes
  cron.schedule('*/10 * * * *', autoCheckoutExpiredOnlineCheckins, {
    scheduled: true,
  });
  logger.info('Auto-checkout job scheduled (every 10 minutes)');
};

module.exports = { startAutoCheckoutJob };
