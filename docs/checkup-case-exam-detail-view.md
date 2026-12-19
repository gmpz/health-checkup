# `checkup_case_exam_detail_view`

หนึ่งแถวต่อหนึ่งรายการใน `checkup_case_exam` โดยเรียงรายการภายในเคสด้วย `sort_order` และเชื่อมข้อมูลเคสด้วย `case_id` View นี้ดึงเฉพาะเคสที่ไม่ถูก soft delete (`checkup_case.deleted_at IS NULL`)และไม่เปลี่ยน `checkup_case_flat_view`

คอลัมน์ 1–10 มาจาก `checkup_case_exam` โดยตรง: `id`, `case_id`, `service_package_code`, `service_package_name`, `sort_order`, `status`, `status_lab_code`, `status_lab_name`, `result_lab_code`, `result_lab_name`

คอลัมน์ถัดไปเป็นข้อมูลที่รวมความหมายซ้ำและคลี่ออกจาก `details`:

| คอลัมน์ | ความหมาย/ที่มา |
| --- | --- |
| `refer_type` | `lab` หรือ `cxr` เมื่อมีหน่วยส่งต่อ; `NULL` เมื่อไม่มี |
| `refer_code`, `refer_name` | รหัสและชื่อหน่วยส่งต่อ ใช้ `referral_unit_*` สำหรับ Lab หรือ `refer_destination_*` สำหรับ CXR |
| `lab` | รายการนี้มีการเจาะ/เก็บสิ่งส่งตรวจหรือไม่ |
| `send_to_referral` | ส่งสิ่งส่งตรวจไปแม่ข่ายหรือไม่ |
| `lab_progress` | สถานะสิ่งส่งตรวจจากรายละเอียดรายการ |
| `lab_result` | ผลสิ่งส่งตรวจจากรายละเอียดรายการ |
| `lab_reference` | เลขอ้างอิงสิ่งส่งตรวจ |
| `sent_date`, `received_date` | วันที่ส่งและวันที่รับสิ่งส่งตรวจ รูปแบบ `YYYY-MM-DD` |
| `refer_case` | ส่งต่อเคส CXR หรือไม่ |
| `referral_decided` | ตัดสินใจเรื่องส่งต่อ CXR แล้วหรือไม่ |
| `screening_result` | ผลคัดกรอง CXR |
| `skip_reason` | เหตุผลที่ไม่ได้ตรวจ |
| `note` | หมายเหตุ/รายการตรวจเพิ่มเติม |

ฟิลด์ boolean ที่อ่านจาก JSON เป็นข้อความ `true`/`false`; ฟิลด์ที่ไม่มีในข้อมูลเก่าเป็น `NULL` ส่วนค่าที่ไม่ได้กรอกอาจเป็นข้อความว่าง `''` คอลัมน์รหัส/ชื่อสถานะ Lab และผล Lab ใช้ค่าที่บันทึกจากมาสเตอร์ ณ เวลาบันทึกเคส
