CREATE TABLE `checkup_answer_item` (`id` INT NOT NULL AUTO_INCREMENT, `code` VARCHAR(64) NOT NULL, `section` INT NOT NULL, `field_key` VARCHAR(255) NOT NULL, `label` VARCHAR(255) NOT NULL, `answer_type` VARCHAR(16) NOT NULL, `parent_code` VARCHAR(64) NULL, `show_when` JSON NULL, `min_age` INT NULL, `sort_order` INT NOT NULL, `status` VARCHAR(16) NOT NULL DEFAULT 'active', PRIMARY KEY (`id`), UNIQUE INDEX `checkup_answer_item_code_key` (`code`), UNIQUE INDEX `checkup_answer_item_section_field_key_key` (`section`, `field_key`), INDEX `checkup_answer_item_section_sort_order_idx` (`section`, `sort_order`)) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE `checkup_answer_option` (`id` INT NOT NULL AUTO_INCREMENT, `item_code` VARCHAR(64) NOT NULL, `code` VARCHAR(64) NOT NULL, `label` VARCHAR(255) NOT NULL, `sort_order` INT NOT NULL, `status` VARCHAR(16) NOT NULL DEFAULT 'active', PRIMARY KEY (`id`), UNIQUE INDEX `checkup_answer_option_item_code_code_key` (`item_code`, `code`), CONSTRAINT `checkup_answer_option_item_code_fkey` FOREIGN KEY (`item_code`) REFERENCES `checkup_answer_item` (`code`) ON DELETE RESTRICT ON UPDATE CASCADE) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('SYM_01',2,'ไข้ / ตัวร้อน หนาวสั่น','ไข้ / ตัวร้อน หนาวสั่น','single',NULL,NULL,NULL,1);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('SYM_02',2,'ไอ เจ็บคอ น้ำมูก หรือไอเรื้อรังเกิน 2 สัปดาห์','ไอ เจ็บคอ น้ำมูก หรือไอเรื้อรังเกิน 2 สัปดาห์','single',NULL,NULL,NULL,2);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('SYM_03',2,'เหนื่อยหอบ หายใจลำบาก','เหนื่อยหอบ หายใจลำบาก','single',NULL,NULL,NULL,3);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('SYM_04',2,'เจ็บแน่นหน้าอก ใจสั่น หน้ามืด เป็นลม','เจ็บแน่นหน้าอก ใจสั่น หน้ามืด เป็นลม','single',NULL,NULL,NULL,4);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('SYM_05',2,'ปวดศีรษะรุนแรง ชัก แขนขาอ่อนแรง พูดไม่ชัด','ปวดศีรษะรุนแรง ชัก แขนขาอ่อนแรง พูดไม่ชัด','single',NULL,NULL,NULL,5);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('SYM_06',2,'ท้องเสีย อาเจียน ปวดท้องรุนแรง','ท้องเสีย อาเจียน ปวดท้องรุนแรง','single',NULL,NULL,NULL,6);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('SYM_07',2,'ผื่น ตุ่มน้ำ แผลติดเชื้อ','ผื่น ตุ่มน้ำ แผลติดเชื้อ','single',NULL,NULL,NULL,7);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('SYM_08',2,'สัมผัสผู้ป่วยโรคติดต่อ (วัณโรค ไข้หวัดใหญ่ โควิด-19 อื่นๆ)','สัมผัสผู้ป่วยโรคติดต่อ (วัณโรค ไข้หวัดใหญ่ โควิด-19 อื่นๆ)','single',NULL,NULL,NULL,8);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_DISEASE_STATUS',3,'disease_status','โรคประจำตัว','single',NULL,NULL,NULL,1);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_DISEASES',3,'diseases','รายการโรคประจำตัว','multi','HIS_DISEASE_STATUS',JSON_OBJECT('operator', 'equals', 'value', 'มี'),NULL,2);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_DISEASE_OTHER',3,'disease_other','โรคประจำตัวอื่นๆ','text','HIS_DISEASES',JSON_OBJECT('operator', 'equals', 'value', 'อื่นๆ'),NULL,3);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_MEDICATION_STATUS',3,'medication_status','ยาที่ใช้ประจำ','single',NULL,NULL,NULL,4);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_MEDICATIONS',3,'medications','ระบุยาที่ใช้ประจำ','text','HIS_MEDICATION_STATUS',JSON_OBJECT('operator', 'equals', 'value', 'มี'),NULL,5);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_ALLERGY_STATUS',3,'allergy_status','แพ้ยา/อาหาร','single',NULL,NULL,NULL,6);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_ALLERGIES',3,'allergies','ระบุสิ่งที่แพ้','text','HIS_ALLERGY_STATUS',JSON_OBJECT('operator', 'equals', 'value', 'มี'),NULL,7);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_SURGERY',3,'surgery','ผ่าตัด/นอน รพ. ใน 1 ปี','single',NULL,NULL,NULL,8);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_FAMILY',3,'family','ญาติสายตรงเป็น','multi',NULL,NULL,NULL,9);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_FAMILY_STATUS',3,'family_status','สถานะประวัติญาติสายตรง','single',NULL,NULL,NULL,10);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('HIS_VACCINATION',3,'vaccination','วัคซีนตามเกณฑ์อายุ','single',NULL,NULL,NULL,11);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('BEH_SMOKING',4,'smoking','บุหรี่/บุหรี่ไฟฟ้า','single',NULL,NULL,13,1);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('BEH_ALCOHOL',4,'alcohol','แอลกอฮอล์','single',NULL,NULL,13,2);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('BEH_EXERCISE',4,'exercise','ออกกำลังกายเพียงพอตามวัย','single',NULL,NULL,13,3);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('BEH_DEPRESSED',4,'depressed','2Q: หดหู่ เศร้า สิ้นหวัง','single',NULL,NULL,13,4);
INSERT INTO `checkup_answer_item` (`code`,`section`,`field_key`,`label`,`answer_type`,`parent_code`,`show_when`,`min_age`,`sort_order`) VALUES ('BEH_ANHEDONIA',4,'anhedonia','2Q: เบื่อ ไม่สนใจทำอะไร','single',NULL,NULL,13,5);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_01','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_01','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_02','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_02','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_03','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_03','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_04','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_04','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_05','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_05','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_06','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_06','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_07','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_07','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_08','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('SYM_08','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASE_STATUS','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASE_STATUS','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASES','O01','เบาหวาน',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASES','O02','ความดันสูง',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASES','O03','ไขมันสูง',3);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASES','O04','หัวใจ/หลอดเลือด',4);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASES','O05','โรคไต',5);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASES','O06','หอบหืด/ปอดอุดกั้น',6);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASES','O07','มะเร็ง',7);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASES','O08','HIV/ภูมิคุ้มกันต่ำ',8);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_DISEASES','O09','อื่นๆ',9);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_MEDICATION_STATUS','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_MEDICATION_STATUS','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_ALLERGY_STATUS','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_ALLERGY_STATUS','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_SURGERY','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_SURGERY','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_FAMILY','O01','เบาหวาน',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_FAMILY','O02','ความดันฯ',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_FAMILY','O03','ไขมัน/หัวใจ',3);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_FAMILY','O04','มะเร็งลำไส้',4);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_FAMILY','O05','มะเร็งอื่น',5);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_FAMILY_STATUS','O01','ไม่มี',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_FAMILY_STATUS','O02','มี',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_VACCINATION','O01','ครบ',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_VACCINATION','O02','ไม่ครบ',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('HIS_VACCINATION','O03','ไม่ทราบ',3);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_SMOKING','O01','ไม่เคย',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_SMOKING','O02','เลิกแล้ว',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_SMOKING','O03','ยังใช้',3);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_ALCOHOL','O01','ไม่ดื่ม',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_ALCOHOL','O02','บางครั้ง',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_ALCOHOL','O03','ประจำ',3);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_EXERCISE','O01','ใช่',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_EXERCISE','O02','ไม่',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_DEPRESSED','O01','ใช่',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_DEPRESSED','O02','ไม่',2);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_ANHEDONIA','O01','ใช่',1);
INSERT INTO `checkup_answer_option` (`item_code`,`code`,`label`,`sort_order`) VALUES ('BEH_ANHEDONIA','O02','ไม่',2);
ALTER TABLE `checkup_case_answer` ADD COLUMN `item_code` VARCHAR(64) NULL;
UPDATE `checkup_case_answer` a JOIN `checkup_answer_item` i ON i.`section` = a.`section` AND i.`field_key` = a.`field` SET a.`item_code` = i.`code`;
ALTER TABLE `checkup_case_answer` MODIFY `item_code` VARCHAR(64) NOT NULL;
CREATE UNIQUE INDEX `checkup_case_answer_case_id_item_code_key` ON `checkup_case_answer` (`case_id`,`item_code`);
ALTER TABLE `checkup_case_answer` ADD CONSTRAINT `checkup_case_answer_item_code_fkey` FOREIGN KEY (`item_code`) REFERENCES `checkup_answer_item` (`code`) ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE OR REPLACE VIEW `checkup_case_flat_view` AS
SELECT
  c.`id` AS `id`,
  c.`case_number` AS `case_number`,
  c.`service_unit_code` AS `service_unit_code`,
  c.`service_unit` AS `service_unit`,
  c.`patient_ref_cipher` AS `patient_ref_cipher`,
  c.`patient_ref_hash` AS `patient_ref_hash`,
  c.`patient_name_cipher` AS `patient_name_cipher`,
  c.`birth_date_cipher` AS `birth_date_cipher`,
  c.`phone_cipher` AS `phone_cipher`,
  c.`phone_hash` AS `phone_hash`,
  c.`service_datetime` AS `service_datetime`,
  c.`created_by_id` AS `created_by_id`,
  c.`created_by_name` AS `created_by_name`,
  c.`created_at` AS `created_at`,
  c.`updated_by_id` AS `updated_by_id`,
  c.`updated_by_name` AS `updated_by_name`,
  c.`updated_at` AS `updated_at`,
  c.`version` AS `version`,
  (SELECT COUNT(*) FROM `checkup_case_exam` ec WHERE ec.`case_id` = c.`id`) AS `exam_count`,
  (SELECT COUNT(*) FROM `checkup_case_exam` ec WHERE ec.`case_id` = c.`id` AND ec.`sort_order` > 13) AS `exam_overflow_count`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.case_source')) AS `case_source`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.age_group')) AS `age_group`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.informant')) AS `informant`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.entitlement')) AS `entitlement`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.pregnant_or_breastfeeding')) AS `pregnant_or_breastfeeding`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.preliminary_result')) AS `preliminary_result`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.preliminary_referral')) AS `preliminary_referral`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.screener_name')) AS `screener_name`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.screener_position')) AS `screener_position`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.overall_status')) AS `overall_status`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.age')) AS `age`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.gender')) AS `gender`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.package_id')) AS `package_id`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.package_name')) AS `package_name`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.lab_sent')) AS `lab_sent`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.lab_status')) AS `lab_status`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.lab_referral_unit')) AS `lab_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.result_summary')) AS `result_summary`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_other')) AS `abnormal_other`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.claim_status')) AS `claim_status`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[0]')) AS `abnormal_finding_1`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[1]')) AS `abnormal_finding_2`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[2]')) AS `abnormal_finding_3`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[3]')) AS `abnormal_finding_4`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[4]')) AS `abnormal_finding_5`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[5]')) AS `abnormal_finding_6`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[6]')) AS `abnormal_finding_7`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[7]')) AS `abnormal_finding_8`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[8]')) AS `abnormal_finding_9`,
  JSON_UNQUOTE(JSON_EXTRACT(c.`form_data`, '$.abnormal_findings[9]')) AS `abnormal_finding_10`,
  ans.`symptom_1` AS `symptom_1`,
  ans.`symptom_2` AS `symptom_2`,
  ans.`symptom_3` AS `symptom_3`,
  ans.`symptom_4` AS `symptom_4`,
  ans.`symptom_5` AS `symptom_5`,
  ans.`symptom_6` AS `symptom_6`,
  ans.`symptom_7` AS `symptom_7`,
  ans.`symptom_8` AS `symptom_8`,
  ans.`history_disease_status` AS `history_disease_status`,
  ans.`history_diseases` AS `history_diseases`,
  ans.`history_disease_other` AS `history_disease_other`,
  ans.`history_medication_status` AS `history_medication_status`,
  ans.`history_medications` AS `history_medications`,
  ans.`history_allergy_status` AS `history_allergy_status`,
  ans.`history_allergies` AS `history_allergies`,
  ans.`history_surgery` AS `history_surgery`,
  ans.`history_family` AS `history_family`,
  ans.`history_family_status` AS `history_family_status`,
  ans.`history_vaccination` AS `history_vaccination`,
  ans.`behavior_smoking` AS `behavior_smoking`,
  ans.`behavior_alcohol` AS `behavior_alcohol`,
  ans.`behavior_exercise` AS `behavior_exercise`,
  ans.`behavior_depressed` AS `behavior_depressed`,
  ans.`behavior_anhedonia` AS `behavior_anhedonia`,
  e1.`service_package_code` AS `exam_1_service_package_code`,
  e1.`service_package_name` AS `exam_1_service_package_name`,
  e1.`status` AS `exam_1_status`,
  e1.`status_lab_code` AS `exam_1_status_lab_code`,
  e1.`status_lab_name` AS `exam_1_status_lab_name`,
  e1.`result_lab_code` AS `exam_1_result_lab_code`,
  e1.`result_lab_name` AS `exam_1_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.lab')) AS `exam_1_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.send_to_referral')) AS `exam_1_send_to_referral`,
  e1.`referral_unit_code` AS `exam_1_referral_unit_code`,
  e1.`referral_unit_name` AS `exam_1_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e1.`referral_unit_code`, e1.`referral_unit_name`), '') AS `exam_1_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.lab_progress')) AS `exam_1_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.lab_result')) AS `exam_1_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.lab_reference')) AS `exam_1_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.sent_date')) AS `exam_1_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.received_date')) AS `exam_1_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.refer_case')) AS `exam_1_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.referral_decided')) AS `exam_1_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.screening_result')) AS `exam_1_screening_result`,
  e1.`refer_destination_code` AS `exam_1_refer_destination_code`,
  e1.`refer_destination_name` AS `exam_1_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e1.`refer_destination_code`, e1.`refer_destination_name`), '') AS `exam_1_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.skip_reason')) AS `exam_1_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e1.`details`, '$.note')) AS `exam_1_note`,
  e2.`service_package_code` AS `exam_2_service_package_code`,
  e2.`service_package_name` AS `exam_2_service_package_name`,
  e2.`status` AS `exam_2_status`,
  e2.`status_lab_code` AS `exam_2_status_lab_code`,
  e2.`status_lab_name` AS `exam_2_status_lab_name`,
  e2.`result_lab_code` AS `exam_2_result_lab_code`,
  e2.`result_lab_name` AS `exam_2_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.lab')) AS `exam_2_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.send_to_referral')) AS `exam_2_send_to_referral`,
  e2.`referral_unit_code` AS `exam_2_referral_unit_code`,
  e2.`referral_unit_name` AS `exam_2_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e2.`referral_unit_code`, e2.`referral_unit_name`), '') AS `exam_2_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.lab_progress')) AS `exam_2_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.lab_result')) AS `exam_2_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.lab_reference')) AS `exam_2_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.sent_date')) AS `exam_2_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.received_date')) AS `exam_2_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.refer_case')) AS `exam_2_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.referral_decided')) AS `exam_2_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.screening_result')) AS `exam_2_screening_result`,
  e2.`refer_destination_code` AS `exam_2_refer_destination_code`,
  e2.`refer_destination_name` AS `exam_2_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e2.`refer_destination_code`, e2.`refer_destination_name`), '') AS `exam_2_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.skip_reason')) AS `exam_2_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e2.`details`, '$.note')) AS `exam_2_note`,
  e3.`service_package_code` AS `exam_3_service_package_code`,
  e3.`service_package_name` AS `exam_3_service_package_name`,
  e3.`status` AS `exam_3_status`,
  e3.`status_lab_code` AS `exam_3_status_lab_code`,
  e3.`status_lab_name` AS `exam_3_status_lab_name`,
  e3.`result_lab_code` AS `exam_3_result_lab_code`,
  e3.`result_lab_name` AS `exam_3_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.lab')) AS `exam_3_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.send_to_referral')) AS `exam_3_send_to_referral`,
  e3.`referral_unit_code` AS `exam_3_referral_unit_code`,
  e3.`referral_unit_name` AS `exam_3_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e3.`referral_unit_code`, e3.`referral_unit_name`), '') AS `exam_3_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.lab_progress')) AS `exam_3_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.lab_result')) AS `exam_3_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.lab_reference')) AS `exam_3_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.sent_date')) AS `exam_3_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.received_date')) AS `exam_3_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.refer_case')) AS `exam_3_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.referral_decided')) AS `exam_3_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.screening_result')) AS `exam_3_screening_result`,
  e3.`refer_destination_code` AS `exam_3_refer_destination_code`,
  e3.`refer_destination_name` AS `exam_3_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e3.`refer_destination_code`, e3.`refer_destination_name`), '') AS `exam_3_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.skip_reason')) AS `exam_3_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e3.`details`, '$.note')) AS `exam_3_note`,
  e4.`service_package_code` AS `exam_4_service_package_code`,
  e4.`service_package_name` AS `exam_4_service_package_name`,
  e4.`status` AS `exam_4_status`,
  e4.`status_lab_code` AS `exam_4_status_lab_code`,
  e4.`status_lab_name` AS `exam_4_status_lab_name`,
  e4.`result_lab_code` AS `exam_4_result_lab_code`,
  e4.`result_lab_name` AS `exam_4_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.lab')) AS `exam_4_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.send_to_referral')) AS `exam_4_send_to_referral`,
  e4.`referral_unit_code` AS `exam_4_referral_unit_code`,
  e4.`referral_unit_name` AS `exam_4_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e4.`referral_unit_code`, e4.`referral_unit_name`), '') AS `exam_4_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.lab_progress')) AS `exam_4_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.lab_result')) AS `exam_4_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.lab_reference')) AS `exam_4_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.sent_date')) AS `exam_4_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.received_date')) AS `exam_4_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.refer_case')) AS `exam_4_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.referral_decided')) AS `exam_4_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.screening_result')) AS `exam_4_screening_result`,
  e4.`refer_destination_code` AS `exam_4_refer_destination_code`,
  e4.`refer_destination_name` AS `exam_4_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e4.`refer_destination_code`, e4.`refer_destination_name`), '') AS `exam_4_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.skip_reason')) AS `exam_4_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e4.`details`, '$.note')) AS `exam_4_note`,
  e5.`service_package_code` AS `exam_5_service_package_code`,
  e5.`service_package_name` AS `exam_5_service_package_name`,
  e5.`status` AS `exam_5_status`,
  e5.`status_lab_code` AS `exam_5_status_lab_code`,
  e5.`status_lab_name` AS `exam_5_status_lab_name`,
  e5.`result_lab_code` AS `exam_5_result_lab_code`,
  e5.`result_lab_name` AS `exam_5_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.lab')) AS `exam_5_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.send_to_referral')) AS `exam_5_send_to_referral`,
  e5.`referral_unit_code` AS `exam_5_referral_unit_code`,
  e5.`referral_unit_name` AS `exam_5_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e5.`referral_unit_code`, e5.`referral_unit_name`), '') AS `exam_5_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.lab_progress')) AS `exam_5_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.lab_result')) AS `exam_5_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.lab_reference')) AS `exam_5_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.sent_date')) AS `exam_5_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.received_date')) AS `exam_5_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.refer_case')) AS `exam_5_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.referral_decided')) AS `exam_5_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.screening_result')) AS `exam_5_screening_result`,
  e5.`refer_destination_code` AS `exam_5_refer_destination_code`,
  e5.`refer_destination_name` AS `exam_5_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e5.`refer_destination_code`, e5.`refer_destination_name`), '') AS `exam_5_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.skip_reason')) AS `exam_5_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e5.`details`, '$.note')) AS `exam_5_note`,
  e6.`service_package_code` AS `exam_6_service_package_code`,
  e6.`service_package_name` AS `exam_6_service_package_name`,
  e6.`status` AS `exam_6_status`,
  e6.`status_lab_code` AS `exam_6_status_lab_code`,
  e6.`status_lab_name` AS `exam_6_status_lab_name`,
  e6.`result_lab_code` AS `exam_6_result_lab_code`,
  e6.`result_lab_name` AS `exam_6_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.lab')) AS `exam_6_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.send_to_referral')) AS `exam_6_send_to_referral`,
  e6.`referral_unit_code` AS `exam_6_referral_unit_code`,
  e6.`referral_unit_name` AS `exam_6_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e6.`referral_unit_code`, e6.`referral_unit_name`), '') AS `exam_6_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.lab_progress')) AS `exam_6_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.lab_result')) AS `exam_6_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.lab_reference')) AS `exam_6_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.sent_date')) AS `exam_6_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.received_date')) AS `exam_6_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.refer_case')) AS `exam_6_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.referral_decided')) AS `exam_6_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.screening_result')) AS `exam_6_screening_result`,
  e6.`refer_destination_code` AS `exam_6_refer_destination_code`,
  e6.`refer_destination_name` AS `exam_6_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e6.`refer_destination_code`, e6.`refer_destination_name`), '') AS `exam_6_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.skip_reason')) AS `exam_6_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e6.`details`, '$.note')) AS `exam_6_note`,
  e7.`service_package_code` AS `exam_7_service_package_code`,
  e7.`service_package_name` AS `exam_7_service_package_name`,
  e7.`status` AS `exam_7_status`,
  e7.`status_lab_code` AS `exam_7_status_lab_code`,
  e7.`status_lab_name` AS `exam_7_status_lab_name`,
  e7.`result_lab_code` AS `exam_7_result_lab_code`,
  e7.`result_lab_name` AS `exam_7_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.lab')) AS `exam_7_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.send_to_referral')) AS `exam_7_send_to_referral`,
  e7.`referral_unit_code` AS `exam_7_referral_unit_code`,
  e7.`referral_unit_name` AS `exam_7_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e7.`referral_unit_code`, e7.`referral_unit_name`), '') AS `exam_7_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.lab_progress')) AS `exam_7_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.lab_result')) AS `exam_7_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.lab_reference')) AS `exam_7_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.sent_date')) AS `exam_7_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.received_date')) AS `exam_7_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.refer_case')) AS `exam_7_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.referral_decided')) AS `exam_7_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.screening_result')) AS `exam_7_screening_result`,
  e7.`refer_destination_code` AS `exam_7_refer_destination_code`,
  e7.`refer_destination_name` AS `exam_7_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e7.`refer_destination_code`, e7.`refer_destination_name`), '') AS `exam_7_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.skip_reason')) AS `exam_7_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e7.`details`, '$.note')) AS `exam_7_note`,
  e8.`service_package_code` AS `exam_8_service_package_code`,
  e8.`service_package_name` AS `exam_8_service_package_name`,
  e8.`status` AS `exam_8_status`,
  e8.`status_lab_code` AS `exam_8_status_lab_code`,
  e8.`status_lab_name` AS `exam_8_status_lab_name`,
  e8.`result_lab_code` AS `exam_8_result_lab_code`,
  e8.`result_lab_name` AS `exam_8_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.lab')) AS `exam_8_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.send_to_referral')) AS `exam_8_send_to_referral`,
  e8.`referral_unit_code` AS `exam_8_referral_unit_code`,
  e8.`referral_unit_name` AS `exam_8_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e8.`referral_unit_code`, e8.`referral_unit_name`), '') AS `exam_8_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.lab_progress')) AS `exam_8_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.lab_result')) AS `exam_8_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.lab_reference')) AS `exam_8_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.sent_date')) AS `exam_8_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.received_date')) AS `exam_8_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.refer_case')) AS `exam_8_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.referral_decided')) AS `exam_8_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.screening_result')) AS `exam_8_screening_result`,
  e8.`refer_destination_code` AS `exam_8_refer_destination_code`,
  e8.`refer_destination_name` AS `exam_8_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e8.`refer_destination_code`, e8.`refer_destination_name`), '') AS `exam_8_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.skip_reason')) AS `exam_8_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e8.`details`, '$.note')) AS `exam_8_note`,
  e9.`service_package_code` AS `exam_9_service_package_code`,
  e9.`service_package_name` AS `exam_9_service_package_name`,
  e9.`status` AS `exam_9_status`,
  e9.`status_lab_code` AS `exam_9_status_lab_code`,
  e9.`status_lab_name` AS `exam_9_status_lab_name`,
  e9.`result_lab_code` AS `exam_9_result_lab_code`,
  e9.`result_lab_name` AS `exam_9_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.lab')) AS `exam_9_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.send_to_referral')) AS `exam_9_send_to_referral`,
  e9.`referral_unit_code` AS `exam_9_referral_unit_code`,
  e9.`referral_unit_name` AS `exam_9_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e9.`referral_unit_code`, e9.`referral_unit_name`), '') AS `exam_9_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.lab_progress')) AS `exam_9_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.lab_result')) AS `exam_9_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.lab_reference')) AS `exam_9_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.sent_date')) AS `exam_9_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.received_date')) AS `exam_9_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.refer_case')) AS `exam_9_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.referral_decided')) AS `exam_9_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.screening_result')) AS `exam_9_screening_result`,
  e9.`refer_destination_code` AS `exam_9_refer_destination_code`,
  e9.`refer_destination_name` AS `exam_9_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e9.`refer_destination_code`, e9.`refer_destination_name`), '') AS `exam_9_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.skip_reason')) AS `exam_9_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e9.`details`, '$.note')) AS `exam_9_note`,
  e10.`service_package_code` AS `exam_10_service_package_code`,
  e10.`service_package_name` AS `exam_10_service_package_name`,
  e10.`status` AS `exam_10_status`,
  e10.`status_lab_code` AS `exam_10_status_lab_code`,
  e10.`status_lab_name` AS `exam_10_status_lab_name`,
  e10.`result_lab_code` AS `exam_10_result_lab_code`,
  e10.`result_lab_name` AS `exam_10_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.lab')) AS `exam_10_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.send_to_referral')) AS `exam_10_send_to_referral`,
  e10.`referral_unit_code` AS `exam_10_referral_unit_code`,
  e10.`referral_unit_name` AS `exam_10_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e10.`referral_unit_code`, e10.`referral_unit_name`), '') AS `exam_10_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.lab_progress')) AS `exam_10_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.lab_result')) AS `exam_10_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.lab_reference')) AS `exam_10_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.sent_date')) AS `exam_10_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.received_date')) AS `exam_10_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.refer_case')) AS `exam_10_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.referral_decided')) AS `exam_10_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.screening_result')) AS `exam_10_screening_result`,
  e10.`refer_destination_code` AS `exam_10_refer_destination_code`,
  e10.`refer_destination_name` AS `exam_10_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e10.`refer_destination_code`, e10.`refer_destination_name`), '') AS `exam_10_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.skip_reason')) AS `exam_10_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e10.`details`, '$.note')) AS `exam_10_note`,
  e11.`service_package_code` AS `exam_11_service_package_code`,
  e11.`service_package_name` AS `exam_11_service_package_name`,
  e11.`status` AS `exam_11_status`,
  e11.`status_lab_code` AS `exam_11_status_lab_code`,
  e11.`status_lab_name` AS `exam_11_status_lab_name`,
  e11.`result_lab_code` AS `exam_11_result_lab_code`,
  e11.`result_lab_name` AS `exam_11_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.lab')) AS `exam_11_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.send_to_referral')) AS `exam_11_send_to_referral`,
  e11.`referral_unit_code` AS `exam_11_referral_unit_code`,
  e11.`referral_unit_name` AS `exam_11_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e11.`referral_unit_code`, e11.`referral_unit_name`), '') AS `exam_11_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.lab_progress')) AS `exam_11_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.lab_result')) AS `exam_11_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.lab_reference')) AS `exam_11_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.sent_date')) AS `exam_11_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.received_date')) AS `exam_11_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.refer_case')) AS `exam_11_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.referral_decided')) AS `exam_11_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.screening_result')) AS `exam_11_screening_result`,
  e11.`refer_destination_code` AS `exam_11_refer_destination_code`,
  e11.`refer_destination_name` AS `exam_11_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e11.`refer_destination_code`, e11.`refer_destination_name`), '') AS `exam_11_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.skip_reason')) AS `exam_11_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e11.`details`, '$.note')) AS `exam_11_note`,
  e12.`service_package_code` AS `exam_12_service_package_code`,
  e12.`service_package_name` AS `exam_12_service_package_name`,
  e12.`status` AS `exam_12_status`,
  e12.`status_lab_code` AS `exam_12_status_lab_code`,
  e12.`status_lab_name` AS `exam_12_status_lab_name`,
  e12.`result_lab_code` AS `exam_12_result_lab_code`,
  e12.`result_lab_name` AS `exam_12_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.lab')) AS `exam_12_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.send_to_referral')) AS `exam_12_send_to_referral`,
  e12.`referral_unit_code` AS `exam_12_referral_unit_code`,
  e12.`referral_unit_name` AS `exam_12_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e12.`referral_unit_code`, e12.`referral_unit_name`), '') AS `exam_12_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.lab_progress')) AS `exam_12_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.lab_result')) AS `exam_12_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.lab_reference')) AS `exam_12_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.sent_date')) AS `exam_12_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.received_date')) AS `exam_12_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.refer_case')) AS `exam_12_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.referral_decided')) AS `exam_12_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.screening_result')) AS `exam_12_screening_result`,
  e12.`refer_destination_code` AS `exam_12_refer_destination_code`,
  e12.`refer_destination_name` AS `exam_12_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e12.`refer_destination_code`, e12.`refer_destination_name`), '') AS `exam_12_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.skip_reason')) AS `exam_12_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e12.`details`, '$.note')) AS `exam_12_note`,
  e13.`service_package_code` AS `exam_13_service_package_code`,
  e13.`service_package_name` AS `exam_13_service_package_name`,
  e13.`status` AS `exam_13_status`,
  e13.`status_lab_code` AS `exam_13_status_lab_code`,
  e13.`status_lab_name` AS `exam_13_status_lab_name`,
  e13.`result_lab_code` AS `exam_13_result_lab_code`,
  e13.`result_lab_name` AS `exam_13_result_lab_name`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.lab')) AS `exam_13_lab`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.send_to_referral')) AS `exam_13_send_to_referral`,
  e13.`referral_unit_code` AS `exam_13_referral_unit_code`,
  e13.`referral_unit_name` AS `exam_13_referral_unit_name`,
  NULLIF(CONCAT_WS(' ', e13.`referral_unit_code`, e13.`referral_unit_name`), '') AS `exam_13_referral_unit`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.lab_progress')) AS `exam_13_lab_progress`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.lab_result')) AS `exam_13_lab_result`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.lab_reference')) AS `exam_13_lab_reference`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.sent_date')) AS `exam_13_sent_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.received_date')) AS `exam_13_received_date`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.refer_case')) AS `exam_13_refer_case`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.referral_decided')) AS `exam_13_referral_decided`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.screening_result')) AS `exam_13_screening_result`,
  e13.`refer_destination_code` AS `exam_13_refer_destination_code`,
  e13.`refer_destination_name` AS `exam_13_refer_destination_name`,
  NULLIF(CONCAT_WS(' ', e13.`refer_destination_code`, e13.`refer_destination_name`), '') AS `exam_13_refer_destination`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.skip_reason')) AS `exam_13_skip_reason`,
  JSON_UNQUOTE(JSON_EXTRACT(e13.`details`, '$.note')) AS `exam_13_note`
FROM `checkup_case` c
LEFT JOIN (
SELECT a.`case_id`,
  MAX(CASE WHEN a.`item_code` = 'SYM_01' THEN JSON_UNQUOTE(a.`answer`) END) AS `symptom_1`,
  MAX(CASE WHEN a.`item_code` = 'SYM_02' THEN JSON_UNQUOTE(a.`answer`) END) AS `symptom_2`,
  MAX(CASE WHEN a.`item_code` = 'SYM_03' THEN JSON_UNQUOTE(a.`answer`) END) AS `symptom_3`,
  MAX(CASE WHEN a.`item_code` = 'SYM_04' THEN JSON_UNQUOTE(a.`answer`) END) AS `symptom_4`,
  MAX(CASE WHEN a.`item_code` = 'SYM_05' THEN JSON_UNQUOTE(a.`answer`) END) AS `symptom_5`,
  MAX(CASE WHEN a.`item_code` = 'SYM_06' THEN JSON_UNQUOTE(a.`answer`) END) AS `symptom_6`,
  MAX(CASE WHEN a.`item_code` = 'SYM_07' THEN JSON_UNQUOTE(a.`answer`) END) AS `symptom_7`,
  MAX(CASE WHEN a.`item_code` = 'SYM_08' THEN JSON_UNQUOTE(a.`answer`) END) AS `symptom_8`,
  MAX(CASE WHEN a.`item_code` = 'HIS_DISEASE_STATUS' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_disease_status`,
  MAX(CASE WHEN a.`item_code` = 'HIS_DISEASES' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_diseases`,
  MAX(CASE WHEN a.`item_code` = 'HIS_DISEASE_OTHER' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_disease_other`,
  MAX(CASE WHEN a.`item_code` = 'HIS_MEDICATION_STATUS' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_medication_status`,
  MAX(CASE WHEN a.`item_code` = 'HIS_MEDICATIONS' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_medications`,
  MAX(CASE WHEN a.`item_code` = 'HIS_ALLERGY_STATUS' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_allergy_status`,
  MAX(CASE WHEN a.`item_code` = 'HIS_ALLERGIES' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_allergies`,
  MAX(CASE WHEN a.`item_code` = 'HIS_SURGERY' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_surgery`,
  MAX(CASE WHEN a.`item_code` = 'HIS_FAMILY' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_family`,
  MAX(CASE WHEN a.`item_code` = 'HIS_FAMILY_STATUS' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_family_status`,
  MAX(CASE WHEN a.`item_code` = 'HIS_VACCINATION' THEN JSON_UNQUOTE(a.`answer`) END) AS `history_vaccination`,
  MAX(CASE WHEN a.`item_code` = 'BEH_SMOKING' THEN JSON_UNQUOTE(a.`answer`) END) AS `behavior_smoking`,
  MAX(CASE WHEN a.`item_code` = 'BEH_ALCOHOL' THEN JSON_UNQUOTE(a.`answer`) END) AS `behavior_alcohol`,
  MAX(CASE WHEN a.`item_code` = 'BEH_EXERCISE' THEN JSON_UNQUOTE(a.`answer`) END) AS `behavior_exercise`,
  MAX(CASE WHEN a.`item_code` = 'BEH_DEPRESSED' THEN JSON_UNQUOTE(a.`answer`) END) AS `behavior_depressed`,
  MAX(CASE WHEN a.`item_code` = 'BEH_ANHEDONIA' THEN JSON_UNQUOTE(a.`answer`) END) AS `behavior_anhedonia`
FROM `checkup_case_answer` a
GROUP BY a.`case_id`
) ans ON ans.`case_id` = c.`id`
LEFT JOIN `checkup_case_exam` e1 ON e1.`case_id` = c.`id` AND e1.`sort_order` = 1
LEFT JOIN `checkup_case_exam` e2 ON e2.`case_id` = c.`id` AND e2.`sort_order` = 2
LEFT JOIN `checkup_case_exam` e3 ON e3.`case_id` = c.`id` AND e3.`sort_order` = 3
LEFT JOIN `checkup_case_exam` e4 ON e4.`case_id` = c.`id` AND e4.`sort_order` = 4
LEFT JOIN `checkup_case_exam` e5 ON e5.`case_id` = c.`id` AND e5.`sort_order` = 5
LEFT JOIN `checkup_case_exam` e6 ON e6.`case_id` = c.`id` AND e6.`sort_order` = 6
LEFT JOIN `checkup_case_exam` e7 ON e7.`case_id` = c.`id` AND e7.`sort_order` = 7
LEFT JOIN `checkup_case_exam` e8 ON e8.`case_id` = c.`id` AND e8.`sort_order` = 8
LEFT JOIN `checkup_case_exam` e9 ON e9.`case_id` = c.`id` AND e9.`sort_order` = 9
LEFT JOIN `checkup_case_exam` e10 ON e10.`case_id` = c.`id` AND e10.`sort_order` = 10
LEFT JOIN `checkup_case_exam` e11 ON e11.`case_id` = c.`id` AND e11.`sort_order` = 11
LEFT JOIN `checkup_case_exam` e12 ON e12.`case_id` = c.`id` AND e12.`sort_order` = 12
LEFT JOIN `checkup_case_exam` e13 ON e13.`case_id` = c.`id` AND e13.`sort_order` = 13
WHERE c.`deleted_at` IS NULL;
