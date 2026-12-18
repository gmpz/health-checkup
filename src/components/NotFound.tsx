"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function NotFound({ children }: { children?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-24 text-center">
      <p className="text-6xl font-semibold tracking-tight">404</p>
      <p className="text-muted-foreground">{children ?? "ไม่พบหน้าที่ต้องการ"}</p>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => window.history.back()}>
          ย้อนกลับ
        </Button>
        <Button nativeButton={false} render={<Link href="/" />}>กลับหน้าหลัก</Button>
      </div>
    </div>
  );
}
