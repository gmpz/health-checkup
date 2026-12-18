# Master คำถามส่วนที่ 2–4

`checkup_answer_item` ใช้เลข `id` แบบ auto increment เป็น PK และใช้ `code` เป็นรหัสธุรกิจที่คงที่สำหรับเชื่อมคำตอบและรายงาน อย่าเปลี่ยน `code` หลังมีคำตอบแล้ว แก้ `label` ได้โดยไม่กระทบข้อมูลเดิม

`checkup_answer_option` เก็บตัวเลือกของคำถาม แต่ละตัวเลือกมี PK ตัวเลขและ `code` ภายใต้ `item_code` เดียวกัน ข้อมูลคำตอบเดิมยังเป็นข้อความตามฟอร์มปัจจุบันเพื่อคงพฤติกรรมเดิม รหัสตัวเลือกเตรียมไว้สำหรับการเปลี่ยนไปบันทึกแบบรหัสในอนาคต

`field_key` ใช้ภาษาอังกฤษแบบ `snake_case` เช่น `fever`, `breathing_difficulty` และ `infectious_contact` ส่วนข้อความภาษาไทยอยู่ใน `label` เท่านั้น Migration `20261218060000_english_symptom_field_keys` เปลี่ยน `field_key` และ `checkup_case_answer.field` ของส่วนที่ 2 โดยยังคง `item_code` เดิม

ชนิด `answer_type` ที่เตรียมไว้: `single`, `multi`, `text`, `number`, `date` คำถามย่อยใช้ `parent_code` อ้างรหัสคำถามหลักและ `show_when` เป็น JSON เช่น `{"operator":"equals","value":"มี"}` คำถามอายุ 13 ปีขึ้นไปใช้ `min_age = 13` และเรียงด้วย `sort_order` คำถามที่เลิกใช้ให้ตั้ง `status = inactive` โดยไม่ลบ เพื่อให้คำตอบเก่ายังคงอ้างอิงได้

การเพิ่มคำถามใหม่ต้องเพิ่มรายการ master และปรับฟอร์มให้ส่งค่าใน `symptoms`, `history` หรือ `behaviors` โดยใช้ `field_key` ที่ตรงกัน ฝั่ง server ตรวจว่าคำถามมีอยู่และ active ก่อนบันทึก ปัจจุบัน UI ของส่วนที่ 2–4 ยังใช้รายการที่กำหนดใน `ScreeningSection.tsx`; การเพิ่มแถวในฐานข้อมูลอย่างเดียวจะยังไม่สร้างช่องกรอกโดยอัตโนมัติ

Migration `20261218050000_checkup_answer_master` เพิ่ม master 24 รายการ ตัวเลือก 55 รายการ เติม `item_code` ให้คำตอบเดิมจาก `(section, field)` และเปลี่ยน flat view ให้อ้างรหัสแทนข้อความคำถาม
