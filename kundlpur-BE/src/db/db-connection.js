const { Sequelize } = require('sequelize');
const config = require('../config/config');
const logger = require('../config/logger');

const sequelize = new Sequelize(config.oracle.database, config.oracle.user, config.oracle.password, {
  host: config.oracle.host,
  dialect: 'mysql',
  logging: false,
  pool: { max: 5, min: 0, idle: 10000 }
})

sequelize.authenticate().then(async () => {
  // Disable ONLY_FULL_GROUP_BY to allow legacy GROUP BY queries
  try {
    await sequelize.query("SET SESSION sql_mode=(SELECT REPLACE(@@sql_mode,'ONLY_FULL_GROUP_BY',''))");
  } catch (e) {
    logger.error('Failed to set sql_mode:', e.message);
  }
  
  // Add missing 'approver' column to tbl_employees if it doesn't exist
  try {
    await sequelize.query(`
      ALTER TABLE tbl_employees ADD COLUMN approver TINYINT(1) DEFAULT 0
    `);
    logger.log('info', 'Added approver column to tbl_employees');
  } catch (e) {
    // Column might already exist - that's fine
    if (!e.message.includes('Duplicate column')) {
      // Only log if it's not a duplicate column error
    }
  }
  
  // Sync disabled due to encoding issues with Hindi text
  // await sequelize.sync({ alter: true });
  
  logger.log('info', 'connected');
}).catch((err) => {
  logger.error('error', err);
})

module.exports = sequelize






