CREATE OR REPLACE VIEW `checkup_case_exam_detail_view` AS
SELECT
  e.`id`,
  e.`case_id`,
  e.`service_package_code`,
  e.`service_package_name`,
  e.`sort_order`,
  e.`status`,
  e.`status_lab_code`,
  e.`status_lab_name`,
  e.`result_lab_code`,
  e.`result_lab_name`,
  CASE
    WHEN e.`referral_unit_code` IS NOT NULL OR e.`referral_unit_name` IS NOT NULL THEN 'lab'
    WHEN e.`refer_destination_code` IS NOT NULL OR e.`refer_destination_name` IS NOT NULL THEN 'cxr'
    ELSE NULL
  END AS `refer_type`,
  COALESCE(e.`referral_unit_code`, e.`refer_destination_code`) AS `refer_code`,
  COALESCE(e.`referral_unit_name`, e.`refer_destination_name`) AS `refer_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.lab')) AS `lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.send_to_referral')) AS `send_to_referral`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.lab_progress')) AS `lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.lab_result')) AS `lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.lab_reference')) AS `lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.sent_date')) AS `sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.received_date')) AS `received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.refer_case')) AS `refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.referral_decided')) AS `referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.screening_result')) AS `screening_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.skip_reason')) AS `skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e.`details`, '$.note')) AS `note`
FROM `checkup_case_exam` e
INNER JOIN `checkup_case` c ON c.`id` = e.`case_id`
WHERE c.`deleted_at` IS NULL;
