# HealthCheck

แอปบันทึกเคสตรวจสุขภาพบน Next.js App Router, TypeScript, Tailwind CSS และ shadcn/ui

## ฐานข้อมูล MySQL

ตั้ง `DATABASE_URL` ใน `.env` แล้วใช้ `npx prisma db pull` เพื่ออ่านโครงสร้างตารางเดิม และ `npx prisma generate` เพื่อสร้าง Prisma Client ส่วนเชื่อมต่อฝั่ง server อยู่ใน `src/lib/server/prisma.ts` และคำสั่งอ่าน master อยู่ใน `src/lib/server/masterData.ts`

ฐานที่เชื่อมต่อมีตาราง master 13 ตารางพร้อม primary key และ foreign key แล้ว `prisma/schema.prisma` introspect โครงสร้างล่าสุดและสร้าง Prisma Client สำหรับทุกตารางได้ คำสั่งอ่าน master ที่มีอยู่ยังใช้ SQL แบบระบุ query คงที่ ตาราง master ดูแลโครงสร้างภายนอก Prisma migrations ส่วนตารางแอป `lab_referral_unit`, `app_user`, `app_admin`, `app_session`, `app_activity` และตาราง `checkup_case*` อยู่ใน migrations ของโปรเจกต์

ก่อนรันแอป ให้ตั้ง `CASE_DATA_KEY` เป็นเลขฐานสิบหก 64 ตัวอักษรใน environment ฝั่ง server (เช่น `openssl rand -hex 32`) และเก็บสำรองให้ปลอดภัย คีย์นี้ใช้ AES-256-GCM เข้ารหัสเลขลงทะเบียน/visit_id/HN ชื่อ–สกุล วันเกิด และโทรศัพท์ รวมถึงทำ HMAC สำหรับค้นหา ห้ามเปลี่ยนคีย์โดยไม่มีขั้นตอนย้ายข้อมูล เพราะจะอ่านเคสเดิมไม่ได้ ค่าใน `.env` ใช้กับเครื่องพัฒนาปัจจุบันและไม่ถูก commit

## บัญชีและ Session

ผู้ใช้, สิทธิ์ admin, session, กิจกรรม และเคสเก็บใน MySQL Cookie `health_session` เป็น HttpOnly / SameSite=Lax (Secure ใน production) ฐานข้อมูลเก็บเฉพาะ SHA-256 ของ token ไม่เก็บค่า cookie ตรง ๆ ข้อมูลที่บันทึกหลัง migration อยู่ต่อหลัง restart server ส่วนเคสทดลองที่เคยอยู่ในหน่วยความจำก่อน migration ไม่ได้ถูกย้ายเข้า DB เชื่อม Provider ID จริงผ่าน Health ID แล้ว

- อายุ session สูงสุด 8 ชั่วโมง และหมดอายุเมื่อไม่มีการติดต่อ 30 นาที
- หน้าเว็บที่เปิดใช้งานอยู่ตรวจ session ทุก 30 วินาที เมื่อกลับมาที่แท็บจะตรวจอีกครั้ง
- เมนูผู้ใช้งานแสดงสถานะเข้าสู่ระบบ จำนวน session, Login ล่าสุด และใช้งานล่าสุด อัปเดตทุก 15 วินาที
- สถานะเข้าสู่ระบบหมายถึงมี session ที่ยังไม่หมดอายุ ไม่ได้หมายความว่ากำลังเปิดหน้าเว็บอยู่ การปิดแท็บไม่ใช่ logout
- Logout ยกเลิก session ปัจจุบันทันที การล็อกอินด้วย Provider ID ใหม่จะยกเลิก session เดิมของบัญชีนั้นทุกเครื่อง เพื่อให้หน่วยบริการปัจจุบันสอดคล้องกัน
- หลายแท็บใน browser เดียวกันใช้ cookie/session เดียวกัน ทดสอบหลายบัญชีพร้อมกันโดยใช้คนละ browser profile หรือโหมดไม่ระบุตัวตน
- API ตรวจ session และสิทธิ์ทุกครั้ง ป้องกันคำขอเปลี่ยนข้อมูลจาก origin อื่น และไม่ cache ข้อมูลเฉพาะผู้ใช้

หน้า login เลือกหน่วยบริการจาก master ที่ `status_code = '1'` รวมข้อยกเว้นเฉพาะ `00003` ที่ `status_code = '0'` แล้วกดเข้าสู่ระบบด้วย Provider ID ระบบตรวจสังกัดจาก `organization[].hcode` ฝั่ง server ก่อนออก session

OAuth จำลองถูกปิดโดยค่าเริ่มต้นทั้ง development และ production ตั้ง `ENABLE_DEMO_AUTH=true` แล้ว restart server และ refresh หน้าเว็บ เพื่อแสดงตัวเลือกบัญชีและปุ่มเข้าสู่ระบบเดโม่ โดยปุ่ม Provider ID จริงยังใช้ได้ หน้าเว็บอ่านสถานะจาก `/api/auth/config` แบบ no-store และ API login ตรวจ flag ฝั่ง server อีกครั้ง เลือกหน่วยบริการให้ตรงกับรหัสบัญชีเดโม่ ใช้โหมดนี้เฉพาะการทดสอบเท่านั้น บัญชี/สิทธิ์ทดลองใช้ issuer `demo` แยกจากบัญชีจริง ไม่สามารถนำสิทธิ์ admin ทดลองมาใช้กับ Provider ID ได้

## สิทธิ์และขอบเขตข้อมูล

- User เห็นเคส สมาชิก และกิจกรรมของหน่วยตัวเอง (สมาชิกในหน่วยเดียวกันใช้ข้อมูลร่วมกัน) สร้าง/แก้ไข/ลบเคสในหน่วยตัวเองได้
- Admin เห็นทุกหน่วยบริการ ตารางเคส ผู้ใช้งาน และกิจกรรมมีชื่อและรหัสหน่วยบริการ
- แพ็กเกจและรายการตรวจอ่านจาก `tbl_package`, `tbl_age_group` และ `tbl_service_package` ทุกหน่วยใช้ชุดเดียวกัน หน้าแพ็กเกจอ่านอย่างเดียว ส่วนที่ 5 ของเคสเรียงตาม `service_package_code` โดยไม่แบ่งกลุ่ม `service_lab_code` ใช้กำหนดรูปแบบรายละเอียดของรายการตรวจ
- หน่วยแม่ข่ายตั้งต้นอ่าน `mastercup` ตามรหัสหน่วยบริการแล้วบันทึกเป็น `source = system` ใน `lab_referral_unit` รายการที่เพิ่มผ่าน Dialog เลือกได้เฉพาะโรงพยาบาล `hos_type_code = '07'` ที่เปิดใช้งาน และบันทึกเป็น `source = manual` โดยแยกตามหน่วยบริการ ตารางนี้เก็บรหัส ชื่อ สถานะ และเวลาเพิ่ม/แก้ไข User เพิ่มได้แต่ลบไม่ได้ Admin เปลี่ยนสถานะรายการที่เพิ่มเองเป็น `inactive` ได้หากยังไม่มีเคสใช้งาน
- ข้อมูลหน่วยบริการของฉันอ่านอย่างเดียว อ้างอิงบัญชีที่ยืนยันจาก login
- กิจกรรมบันทึกหลังการทำงานสำเร็จ เก็บชื่อผู้ทำและชื่อรายการ ณ เวลานั้น การแก้ไขเคสต่างหน่วยโดย admin ลงประวัติที่หน่วยเจ้าของเคส
- การลบต้นทางไม่ลบประวัติ กิจกรรมของคำสั่งที่ถูกปฏิเสธไม่ถูกบันทึกเป็นการทำงานสำเร็จ

ตอนนี้ตรวจ session, role และขอบเขตหน่วยบริการฝั่ง server พร้อมบันทึกเคสและกิจกรรมในฐานข้อมูลแล้ว `checkup_case` เก็บข้อมูลระดับเคสและผู้สร้าง/ผู้แก้ไขล่าสุด `checkup_case_answer` เก็บคำตอบส่วนที่ 2–4 `checkup_case_exam` เก็บรายการตรวจส่วนที่ 5 พร้อมรหัสและชื่อมาสเตอร์ ณ เวลาบันทึก โดยหน่วยแม่ข่ายของรายการส่งสิ่งส่งตรวจเก็บ `referral_unit_code` กับ `referral_unit_name` และปลายทางส่งต่อ CXR เก็บ `refer_destination_code` กับ `refer_destination_name` แยกกันทั้งในคอลัมน์และ `details` JSON ส่วน `checkup_case_print` เก็บหนึ่งแถวต่อ PDF ที่สร้างสำเร็จ พร้อมเลขอ้างอิง `REF-...` ที่ไม่ซ้ำ ผู้ดาวน์โหลด และเวลา รายงานแสดงเลขนี้ และค้นย้อนกลับในหน้าบันทึกกิจกรรมเพื่อเปิดเคสได้ เหตุการณ์เดิมที่สั่งพิมพ์ผ่านเบราว์เซอร์ยังแยกด้วย `method = browser_print` ส่วน PDF ใหม่ใช้ `method = pdf_download` การลบเคสเป็นการทำเครื่องหมายลบเพื่อรักษาประวัติและกิจกรรม แหล่งยืนยันตัวตนจริงคือ Provider ID ผ่าน Health ID ข้อมูล role หรือรหัสหน่วยที่ browser ส่งมาไม่ใช่หลักฐานสิทธิ์

การสร้าง PDF ใช้ Google Chrome แบบ headless บน server ติดตั้ง Chrome บนเครื่องรันแอป หรือกำหนด `PDF_CHROME_PATH` เป็น path ของ executable ปุ่มดาวน์โหลดเรียก API ที่ตรวจ session และสิทธิ์เคส สร้าง PDF ก่อน แล้วจึงบันทึกกิจกรรมเมื่อไฟล์พร้อมส่งกลับ ผู้ใช้ไม่ต้องเปิดหน้าต่างพิมพ์

## Power BI

หน้า Dashboard ฝังรายงานรวม Power BI ด้วย iframe โดยใช้ลิงก์ที่กำหนดใน `src/app/dashboard/page.tsx`

## รันและตรวจสอบ

```sh
npm install
npm run dev
```

เปิด http://localhost:3000

```sh
npx tsc --noEmit
npm run lint
node --test tests/permissions.test.mjs
npm run build
```

ชุดทดสอบสิทธิ์ครอบคลุม login รหัสไม่ตรง, การข้ามหน่วย, สมาชิกหน่วยเดียวกัน, master admin-only, referral add-only, การปลอมข้อมูลเจ้าของเคส และกิจกรรมหลัง admin แก้ไขเคสต่างหน่วย รวมถึง session หลายเครื่อง การ logout การหมดอายุ และประวัติ login

กฎการพัฒนาอยู่ใน `AGENTS.md`

## Provider ID: เข้าสู่ระบบจริง

ตั้งค่าตาม `.env.oauth.example` ใน `.env` แล้ว restart server โดยใช้ credentials ของบริการนี้ `PROVIDER_ID_REDIRECT_URI` ต้องตรงกับ URL ที่ลงทะเบียนกับ Health ID ทุกตัวอักษร รวม slash ท้าย path เปิดหน้าแอปจาก origin เดียวกัน ใช้ HTTPS ใน production; localhost ใช้ HTTP ได้เฉพาะ development ตัวแปร `PROVIDER_ID_INSPECT` เดิมไม่มีผลแล้ว callback จะล็อกอินจริงเสมอ

Flow: เลือกหน่วย → `POST /api/auth/providerid` → ยืนยันตัวตนกับ Health ID → `GET /providerid` → แลก Health token / Provider token → Profile → ตรวจ Org → บันทึกบัญชี/session/กิจกรรม → `/dashboard`

- state เป็นค่าสุ่มใน HttpOnly / SameSite=Lax cookie อายุ 10 นาที ผูกหน่วยบริการด้วย HMAC โดยใช้ Health ID client secret ปฏิเสธ cookie ที่แก้ไขหรือหมดอายุ และล้างเมื่อ callback เสร็จ
- ตรวจ master ว่าหน่วยเปิดใช้งานทั้งก่อน redirect และหลัง callback จากนั้นเลือกเฉพาะ `organization` ที่ `hcode` ตรงกัน หากไม่มีหรือซ้ำจะไม่ออก session ใช้ตำแหน่งจาก Org นั้นและชื่อหน่วยจาก master
- `app_user.issuer = https://provider.id.th`, `subject_hash = SHA-256(provider_id.trim())`, ชื่อจาก `name_th` ใช้ unique key เดิมเพื่อ upsert บัญชี ไม่มีการเก็บ raw provider_id, hash_cid, upstream tokens หรือ profile ทั้งชุด บัญชี inactive เข้าระบบไม่ได้
- `app_admin` ให้สิทธิ์เมื่อ issuer และ subject_hash ตรงกันและ status เป็น active; ถ้าไม่มีจะเป็น user เสมอ ไม่ใช้ role จาก Provider ID หรือ browser
- เขียนบัญชี/session/กิจกรรมใน transaction เดียวกัน เก็บเฉพาะ hash ของ session token และยกเลิก session ก่อนหน้าของบัญชีนั้นเมื่อ login ใหม่ รวม cookie เดิมของ browser ถ้ามี เปลี่ยน Org จึงไม่ทิ้ง session ที่ใช้ Org เก่า
- `app_user` เก็บหน่วยปัจจุบันหนึ่งหน่วยต่อบัญชี ไม่เก็บรายการสมาชิกทุก Org สิทธิ์ admin เป็นระดับบัญชีและเห็นข้อมูลทุกหน่วยตามสิทธิ์เดิม
- ใช้ session เดิมของแอป อ่านกลับได้หลัง restart ตรวจ role/status ทุกครั้ง การเปลี่ยนสิทธิ์หรือปิดบัญชีทำให้ session ใช้ต่อไม่ได้ ไม่มี JWT เพิ่ม
- callback ที่ล้มเหลวกลับหน้า login พร้อมข้อความทั่วไป ไม่แสดง token, code, profile หรือ upstream error body และไม่ใช้ host header เป็น redirect ปลายทาง

### ให้สิทธิ์ admin

หลังผู้ใช้ล็อกอินจริงครั้งแรก ตรวจบัญชีใน `app_user` แล้วเพิ่มแถว `app_admin` โดยคัดลอก `issuer` และ `subject_hash` ของบัญชีที่ตรวจสอบแล้ว ตั้ง `status = active` และระบุ `id` แบบ UUID ตาม schema ไม่ต้องใช้ hash_cid และไม่ต้องคำนวณ hash ซ้ำ หลังเปลี่ยนสิทธิ์ให้ล็อกอินใหม่ การติดตั้งนี้ไม่ได้เพิ่มแอดมินให้อัตโนมัติ

### ทดสอบ

```sh
node --test tests/providerId.test.mjs tests/providerSession.test.mjs tests/providerRoutes.test.mjs tests/permissions.test.mjs
npx tsc --noEmit
npm run build
```

Tests ใช้ upstream/ฐานข้อมูลจำลอง ไม่เรียกบัญชีจริงหรือเขียนฐานข้อมูลจริง ทดสอบ Org ที่ไม่ใช่รายการแรก/อยู่นอก 10 รายการแรก, ปฏิเสธ Org ไม่ตรง/ซ้ำ, cookie ที่เปลี่ยนหน่วย/หมดอายุ, hash ของ token/ตัวตน, สิทธิ์ admin, session หลัง restart, logout, บัญชีปิด และ transaction rollback ก่อนนำไปใช้ให้ลอง login จริง → เลือก Org ที่มี → เปิด dashboard → logout และเลือก Org ที่ไม่มีเพื่อยืนยันว่าถูกปฏิเสธ

ข้อยกเว้นหน่วย `00003` ใช้ `loadLoginServiceUnits()` เฉพาะรายการหน้า login และการตรวจหน่วยก่อน/หลัง OAuth เท่านั้น รายการ master และหน่วยส่งต่อในหน้าอื่นยังกรองสถานะตามเดิม ข้อยกเว้นนี้ไม่ให้สิทธิ์ admin อัตโนมัติ และยังต้องมี `organization[].hcode` ตรงกัน
