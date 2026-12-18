CREATE TABLE `lab_referral_unit` (
  `id` VARCHAR(36) NOT NULL,
  `service_unit_code` VARCHAR(5) NOT NULL,
  `hoscode` VARCHAR(5) NOT NULL,
  `hosname` VARCHAR(255) NOT NULL,
  `source` VARCHAR(16) NOT NULL,
  `status` VARCHAR(16) NOT NULL DEFAULT 'active',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `lab_referral_unit_service_unit_code_hoscode_key` (`service_unit_code`, `hoscode`),
  INDEX `lab_referral_unit_service_unit_code_status_idx` (`service_unit_code`, `status`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
