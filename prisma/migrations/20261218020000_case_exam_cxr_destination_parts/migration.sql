ALTER TABLE `checkup_case_exam`
  ADD COLUMN `refer_destination_code` VARCHAR(5) NULL,
  ADD COLUMN `refer_destination_name` VARCHAR(255) NULL;

UPDATE `checkup_case_exam`
SET
  `refer_destination_code` = CASE
    WHEN JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.refer_destination')) REGEXP '^[0-9]{5} '
    THEN LEFT(JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.refer_destination')), 5)
    ELSE NULL
  END,
  `refer_destination_name` = CASE
    WHEN JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.refer_destination')) REGEXP '^[0-9]{5} '
    THEN TRIM(SUBSTRING(JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.refer_destination')), 7))
    ELSE NULLIF(TRIM(JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.refer_destination'))), '')
  END
WHERE JSON_UNQUOTE(JSON_EXTRACT(`details`, '$.refer_destination')) IS NOT NULL;

UPDATE `checkup_case_exam`
SET `details` = JSON_SET(
  JSON_REMOVE(`details`, '$.refer_destination'),
  '$.refer_destination_code', COALESCE(`refer_destination_code`, ''),
  '$.refer_destination_name', COALESCE(`refer_destination_name`, '')
);
