"use client";
import { BarChart3 } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function PowerBIDashboard({ embedUrl, configured }: { embedUrl: string | null; configured: boolean }) {
  const { user } = useAuth();
  const canView = user.role === 'admin';
  return <div className="min-w-0 space-y-5">
    <div><h1 className="text-2xl font-semibold">Dashboard</h1><p className="mt-1 text-sm text-muted-foreground">ภาพรวมข้อมูลตรวจสุขภาพจาก Power BI</p></div>
    {embedUrl && canView ? <section aria-label="รายงาน Power BI" className="surface overflow-hidden"><iframe src={embedUrl} title="Dashboard ข้อมูลตรวจสุขภาพ — Power BI" className="block h-[65dvh] min-h-[360px] sm:h-[calc(100dvh-15rem)] sm:min-h-[520px] w-full border-0" allowFullScreen /></section> : <section className="surface flex min-h-80 flex-col items-center justify-center gap-4 p-5 text-center sm:p-8">
      <span className="grid size-12 place-items-center rounded-lg bg-primary/10 text-primary"><BarChart3 className="size-6" /></span>
      <h2 className="text-lg font-semibold">{!canView ? 'Dashboard ของหน่วยบริการ' : configured ? 'ไม่สามารถแสดง Dashboard ได้' : 'ยังไม่ได้เชื่อมต่อ Dashboard'}</h2>
      <p className="max-w-md text-sm leading-6 text-muted-foreground">{!canView ? 'กำลังรอการตั้งค่าสิทธิ์รายงาน Power BI แยกตามหน่วยบริการ' : configured ? 'ตรวจสอบการตั้งค่า Embed URL ของ Power BI' : 'เมื่อกำหนดรายงาน Power BI แล้ว Dashboard จะแสดงในหน้านี้'}</p>
    </section>}
  </div>;
}
