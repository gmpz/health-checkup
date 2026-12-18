UPDATE `checkup_case_exam`
SET `details` = JSON_SET(
  JSON_REMOVE(`details`, '$.referral_unit'),
  '$.referral_unit_code', COALESCE(`referral_unit_code`, ''),
  '$.referral_unit_name', COALESCE(`referral_unit_name`, '')
);
