-- Run once on MySQL/MariaDB before using Id Proof on room hold (tbl_holdins).
-- Safe to run multiple times if your server supports IF NOT EXISTS; otherwise run manually once.

ALTER TABLE `tbl_holdins`
  ADD COLUMN `proof` VARCHAR(255) NULL AFTER `address`,
  ADD COLUMN `idNumber` VARCHAR(255) NULL AFTER `proof`;
