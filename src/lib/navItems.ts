import { ClipboardList, Plus, Settings, Users, History, ChartNoAxesCombined, CalendarDays } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: ChartNoAxesCombined },
  { to: "/", label: "รายการเคส", icon: ClipboardList },
  { to: "/cases/new", label: "บันทึกเคสใหม่", icon: Plus },
  { to: "/users", label: "ผู้ใช้งาน", icon: Users },
  { to: "/activity", label: "บันทึกกิจกรรม", icon: History },
  { to: "/queue", label: "ตารางคิว", icon: CalendarDays },
  { to: "/settings", label: "แพ็กเกจ & หน่วยแม่ข่าย", icon: Settings },
];
