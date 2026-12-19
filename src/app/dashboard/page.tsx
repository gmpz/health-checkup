import { Suspense } from "react";
import { connection } from "next/server";

async function PowerBIReport() {
  await connection();
  const embedUrl = process.env.POWER_BI_EMBED_URL?.trim();

  if (!embedUrl) {
    return <p className="p-6 text-center text-muted-foreground">ยังไม่ได้ตั้งค่าลิงก์รายงาน Power BI</p>;
  }

  return (
    <iframe
      title="Dashboard ข้อมูลตรวจสุขภาพ — Power BI"
      src={embedUrl}
      className="block h-[65dvh] min-h-[360px] sm:h-[calc(100dvh-15rem)] sm:min-h-[520px] w-full border-0"
      allowFullScreen
    />
  );
}

export default function DashboardPage() {
  return (
    <div className="min-w-0 space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">ภาพรวมข้อมูลตรวจสุขภาพจาก Power BI</p>
      </div>
      <section aria-label="รายงาน Power BI" className="surface overflow-hidden">
        <Suspense fallback={<p role="status" className="p-6 text-center text-muted-foreground">กำลังโหลดรายงาน Power BI...</p>}>
          <PowerBIReport />
        </Suspense>
      </section>
    </div>
  );
}
