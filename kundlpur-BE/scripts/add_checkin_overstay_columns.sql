-- Run once on MySQL/MariaDB before using online overstay checkout (extra cash at desk).
-- Table name matches src/models/TableName.js (TBL_CHECKIN).

ALTER TABLE tbl_checkins
  ADD COLUMN extraAmount FLOAT NULL DEFAULT 0 COMMENT 'Overstay cash per row (online bookings)',
  ADD COLUMN extraDays INT NULL DEFAULT 0,
  ADD COLUMN extraPaymentMode INT NULL,
  ADD COLUMN extraTransactionId VARCHAR(255) NULL,
  ADD COLUMN extraRemarks VARCHAR(400) NULL,
  ADD COLUMN extraCollectedBy INT NULL,
  ADD COLUMN extraCollectedAt DATETIME NULL;
