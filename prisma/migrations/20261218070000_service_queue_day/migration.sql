CREATE TABLE `service_queue_day` (
  `id` VARCHAR(36) NOT NULL,
  `service_unit_code` VARCHAR(5) NOT NULL,
  `service_date` DATE NOT NULL,
  `capacity` INTEGER NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `service_queue_day_service_unit_code_service_date_key`(`service_unit_code`, `service_date`),
  INDEX `service_queue_day_service_unit_code_service_date_idx`(`service_unit_code`, `service_date`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
