CREATE TABLE `checkup_case` (
  `id` VARCHAR(36) NOT NULL,
  `case_number` VARCHAR(40) NOT NULL,
  `service_unit_code` VARCHAR(5) NOT NULL,
  `service_unit` VARCHAR(255) NOT NULL,
  `patient_ref_cipher` TEXT NOT NULL,
  `patient_ref_hash` CHAR(64) NOT NULL,
  `patient_name_cipher` TEXT NULL,
  `birth_date_cipher` TEXT NULL,
  `phone_cipher` TEXT NULL,
  `phone_hash` CHAR(64) NULL,
  `service_datetime` DATETIME(3) NOT NULL,
  `form_data` JSON NOT NULL,
  `created_by_id` VARCHAR(36) NOT NULL,
  `created_by_name` VARCHAR(255) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_by_id` VARCHAR(36) NOT NULL,
  `updated_by_name` VARCHAR(255) NOT NULL,
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `version` INT NOT NULL DEFAULT 1,
  `deleted_at` DATETIME(3) NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `checkup_case_case_number_key` (`case_number`),
  INDEX `checkup_case_service_unit_code_service_datetime_idx` (`service_unit_code`, `service_datetime`),
  INDEX `checkup_case_service_unit_code_patient_ref_hash_idx` (`service_unit_code`, `patient_ref_hash`),
  INDEX `checkup_case_service_unit_code_phone_hash_idx` (`service_unit_code`, `phone_hash`),
  CONSTRAINT `checkup_case_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `app_user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `checkup_case_updated_by_id_fkey` FOREIGN KEY (`updated_by_id`) REFERENCES `app_user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `checkup_case_answer` (
  `id` VARCHAR(36) NOT NULL,
  `case_id` VARCHAR(36) NOT NULL,
  `section` INT NOT NULL,
  `field` VARCHAR(64) NOT NULL,
  `answer` JSON NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `checkup_case_answer_case_id_section_field_key` (`case_id`, `section`, `field`),
  CONSTRAINT `checkup_case_answer_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `checkup_case` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `checkup_case_exam` (
  `id` VARCHAR(36) NOT NULL,
  `case_id` VARCHAR(36) NOT NULL,
  `service_package_code` VARCHAR(255) NOT NULL,
  `service_package_name` VARCHAR(255) NOT NULL,
  `sort_order` INT NOT NULL,
  `status` VARCHAR(16) NOT NULL,
  `status_lab_code` VARCHAR(255) NULL,
  `status_lab_name` VARCHAR(255) NULL,
  `result_lab_code` VARCHAR(255) NULL,
  `result_lab_name` VARCHAR(255) NULL,
  `details` JSON NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `checkup_case_exam_case_id_service_package_code_key` (`case_id`, `service_package_code`),
  INDEX `checkup_case_exam_case_id_sort_order_idx` (`case_id`, `sort_order`),
  CONSTRAINT `checkup_case_exam_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `checkup_case` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `checkup_case_print` (
  `id` VARCHAR(36) NOT NULL,
  `case_id` VARCHAR(36) NOT NULL,
  `actor_user_id` VARCHAR(36) NOT NULL,
  `actor_session_id` VARCHAR(36) NOT NULL,
  `actor_name` VARCHAR(255) NOT NULL,
  `service_unit_code` VARCHAR(5) NOT NULL,
  `printed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `checkup_case_print_case_id_printed_at_idx` (`case_id`, `printed_at`),
  INDEX `checkup_case_print_actor_user_id_printed_at_idx` (`actor_user_id`, `printed_at`),
  CONSTRAINT `checkup_case_print_case_id_fkey` FOREIGN KEY (`case_id`) REFERENCES `checkup_case` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `checkup_case_print_actor_user_id_fkey` FOREIGN KEY (`actor_user_id`) REFERENCES `app_user` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `checkup_case_print_actor_session_id_fkey` FOREIGN KEY (`actor_session_id`) REFERENCES `app_session` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
