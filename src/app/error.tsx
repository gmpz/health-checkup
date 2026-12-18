"use client";
import { Button } from '@/components/ui/button';
export default function ErrorPage({ reset }: { error: Error & {digest?:string}; reset: () => void }) {
  return <div className="space-y-4 p-8 text-center"><h1 className="text-xl font-semibold">ไม่สามารถแสดงหน้านี้ได้</h1><p>กรุณาลองโหลดข้อมูลอีกครั้ง</p><Button onClick={reset}>ลองอีกครั้ง</Button></div>;
}
