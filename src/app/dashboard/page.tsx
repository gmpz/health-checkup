export default function DashboardPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">ภาพรวมข้อมูลตรวจสุขภาพจาก Power BI</p>
      </div>
      <section aria-label="รายงาน Power BI" className="surface overflow-hidden">
        <iframe
          title="Dashboard ข้อมูลตรวจสุขภาพ — Power BI"
          src="https://app.powerbi.com/view?r=eyJrIjoiYTdhMmQxZDktZTcwMC00YTA2LTg3YTMtYjRlYzY5ZWZhNDMzIiwidCI6IjM2NDZmMDI5LTkwODAtNDVjNS05YjhiLWE5ZDNlYTIxOTBmZiIsImMiOjEwfQ%3D%3D"
          className="block h-[calc(100dvh-15rem)] min-h-[520px] w-full border-0"
          allowFullScreen
        />
      </section>
    </div>
  );
}
