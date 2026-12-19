import { Building2 } from 'lucide-react';
import type { Profile } from '@/lib/backend';

export default function ServiceUnitCard({ user }: { user: Profile }) {
  return <section className="surface min-w-0 space-y-4 p-5 sm:p-6">
    <div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Building2 className="size-4" /></span><div><h2 className="text-[15px] font-semibold">หน่วยบริการของฉัน</h2><p className="mt-1 text-xs text-muted-foreground">ข้อมูลจากบัญชีที่ผ่านการยืนยันตอนเข้าสู่ระบบ</p></div></div>
    <dl className="grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-xs text-muted-foreground">หน่วยบริการ</dt><dd className="mt-1 break-words font-medium">{user.service_unit}</dd></div><div><dt className="text-xs text-muted-foreground">รหัสหน่วยบริการ</dt><dd className="mt-1 break-words font-medium">{user.service_unit_code}</dd></div><div><dt className="text-xs text-muted-foreground">ผู้ใช้งาน</dt><dd className="mt-1 break-words">{user.full_name}</dd></div><div><dt className="text-xs text-muted-foreground">สิทธิ์</dt><dd className="mt-1">{user.role === 'admin' ? 'Admin — ผู้ดูแลระบบ' : 'User — ผู้บันทึกข้อมูล'}</dd></div></dl>
    <p className="text-xs text-muted-foreground">ข้อมูลนี้อ่านอย่างเดียว ไม่สามารถเปลี่ยนหน่วยบริการจากหน้าตั้งค่าได้</p>
  </section>;
}
