CREATE TABLE `app_user` (
  `id` VARCHAR(36) NOT NULL,
  `issuer` VARCHAR(255) NOT NULL,
  `subject_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(255) NOT NULL,
  `position` VARCHAR(255) NULL,
  `service_unit_code` VARCHAR(5) NOT NULL,
  `service_unit` VARCHAR(255) NOT NULL,
  `status` VARCHAR(16) NOT NULL DEFAULT 'active',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `app_user_issuer_subject_hash_key` (`issuer`, `subject_hash`),
  INDEX `app_user_service_unit_code_status_idx` (`service_unit_code`, `status`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `app_admin` (
  `id` VARCHAR(36) NOT NULL,
  `issuer` VARCHAR(255) NOT NULL,
  `subject_hash` VARCHAR(255) NOT NULL,
  `status` VARCHAR(16) NOT NULL DEFAULT 'active',
  `granted_by` VARCHAR(36) NULL,
  `note` VARCHAR(255) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `app_admin_issuer_subject_hash_key` (`issuer`, `subject_hash`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `app_session` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `token_hash` CHAR(64) NOT NULL,
  `service_unit_code` VARCHAR(5) NOT NULL,
  `role_snapshot` VARCHAR(16) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `last_seen_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `expires_at` DATETIME(3) NOT NULL,
  `revoked_at` DATETIME(3) NULL,
  `revoke_reason` VARCHAR(32) NULL,
  UNIQUE INDEX `app_session_token_hash_key` (`token_hash`),
  INDEX `app_session_user_id_revoked_at_expires_at_idx` (`user_id`, `revoked_at`, `expires_at`),
  INDEX `app_session_service_unit_code_revoked_at_idx` (`service_unit_code`, `revoked_at`),
  PRIMARY KEY (`id`),
  CONSTRAINT `app_session_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `app_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `app_activity` (
  `id` VARCHAR(36) NOT NULL,
  `actor_user_id` VARCHAR(36) NOT NULL,
  `actor_session_id` VARCHAR(36) NULL,
  `actor_name` VARCHAR(255) NOT NULL,
  `action` VARCHAR(32) NOT NULL,
  `entity` VARCHAR(32) NOT NULL,
  `entity_id` VARCHAR(255) NOT NULL,
  `entity_name` VARCHAR(255) NOT NULL,
  `service_unit_code` VARCHAR(5) NOT NULL,
  `service_unit` VARCHAR(255) NOT NULL,
  `occurred_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `app_activity_actor_user_id_occurred_at_idx` (`actor_user_id`, `occurred_at`),
  INDEX `app_activity_service_unit_code_occurred_at_idx` (`service_unit_code`, `occurred_at`),
  PRIMARY KEY (`id`),
  CONSTRAINT `app_activity_actor_user_id_fkey` FOREIGN KEY (`actor_user_id`) REFERENCES `app_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `app_activity_actor_session_id_fkey` FOREIGN KEY (`actor_session_id`) REFERENCES `app_session`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `app_admin` (`id`, `issuer`, `subject_hash`, `status`, `note`)
VALUES (UUID(), 'demo', SHA2('demo:demo-admin', 256), 'active', 'บัญชีผู้ดูแลระบบสำหรับโหมดทดลอง');
