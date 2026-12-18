ALTER TABLE `checkup_case_print` ADD COLUMN `reference` VARCHAR(40) NULL;
UPDATE `checkup_case_print` SET `reference` = CONCAT('REF-', UPPER(REPLACE(`id`, '-', '')));
ALTER TABLE `checkup_case_print` MODIFY `reference` VARCHAR(40) NOT NULL;
CREATE UNIQUE INDEX `checkup_case_print_reference_key` ON `checkup_case_print` (`reference`);
