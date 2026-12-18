ALTER TABLE `checkup_case_exam`
  ADD COLUMN `referral_unit_code` VARCHAR(5) NULL,
  ADD COLUMN `referral_unit_name` VARCHAR(255) NULL;

UPDATE `checkup_case_exam`
SET
  `referral_unit_code` = CASE
    WHEN JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.referral_unit')) REGEXP '^[0-9]{5} '
    THEN LEFT(JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.referral_unit')), 5)
    ELSE NULL
  END,
  `referral_unit_name` = CASE
    WHEN JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.referral_unit')) REGEXP '^[0-9]{5} '
    THEN TRIM(SUBSTRING(JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.referral_unit')), 7))
    ELSE NULLIF(TRIM(JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.referral_unit'))), '')
  END
WHERE JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.referral_unit')) IS NOT NULL;
