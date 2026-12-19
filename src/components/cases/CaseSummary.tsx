"use client";
import type { CheckupCase, CheckupPackage } from '@/lib/checkupTypes';
import { GENDER } from '@/lib/checkupLabels';
import { formatThaiDateTime } from '@/lib/formatDate';
import { caseProgress } from '@/lib/screening';
import CaseProgressStatus from './CaseProgressStatus';
import { packageNameForCase } from '@/lib/demoPackages';
import { Download, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { useState } from 'react';

export default function CaseSummary({ item, packages }: { item: CheckupCase; packages: CheckupPackage[] }) {
  const progress = caseProgress(item,packages);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  async function download() {
    setDownloading(true); setDownloadError('');
    try {
      const response = await fetch(`/api/checkup/cases/${encodeURIComponent(item.id)}/pdf`, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || 'ดาวน์โหลด PDF ไม่สำเร็จ');
      }
      const blob = await response.blob();
      const filename = response.headers.get('Content-Disposition')?.match(/filename="([^"]+)"/)?.[1] ?? `${item.case_number}.pdf`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = filename;
      document.body.append(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
    catch (error) { setDownloadError(error instanceof Error ? error.message : 'ดาวน์โหลด PDF ไม่สำเร็จ'); }
    finally { setDownloading(false); }
  }

  return (
    <section aria-label="สรุปเคสที่บันทึก" className="surface p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <p className="eyebrow">Case Record</p>
          <h1 className="break-words text-2xl font-semibold tracking-tight text-foreground">{item.case_number}</h1>
          <div className="space-y-1 text-[13px] leading-relaxed text-muted-foreground">
            <p className="break-words">เลขลงทะเบียน / visit_id / HN: {item.patient_ref}</p>
            {item.case_source && <p>ที่มาของเคส: {item.case_source === 'mor_prom' ? 'หมอพร้อม' : 'Walk-in'}</p>}
            <p className="break-words">{packageNameForCase(item, packages)} · {item.age} ปี · {item.gender ? GENDER[item.gender] : '-'}</p>
            <p className="break-words">{item.service_unit || 'ไม่ระบุหน่วยบริการ'} · รับบริการ {formatThaiDateTime(item.service_datetime)}</p>
          </div>
          <CaseProgressStatus progress={progress} />
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:justify-end">
          {item.created_by_name && <HoverCard>
            <HoverCardTrigger render={<Button type="button" variant="outline" size="icon" aria-label="ดูประวัติการบันทึกเคส" />}><History className="size-4" /></HoverCardTrigger>
            <HoverCardContent align="end" className="w-72 space-y-2 text-xs leading-relaxed">
              <p className="break-words">บันทึกโดย {item.created_by_name} · {formatThaiDateTime(item.created_at)}</p>
              {item.updated_by_name && (item.version ?? 1) > 1 && <p className="break-words">แก้ไขล่าสุดโดย {item.updated_by_name} · {formatThaiDateTime(item.updated_at)}</p>}
            </HoverCardContent>
          </HoverCard>}
          <Button type="button" variant="outline" disabled={downloading} onClick={() => void download()}><Download className="size-4" /> <span className="hidden sm:inline">{downloading ? 'กำลังสร้าง PDF' : 'ดาวน์โหลด PDF'}</span><span className="sr-only sm:hidden">ดาวน์โหลด PDF</span></Button>
        </div>
      </div>
      {downloadError && <p role="alert" className="mt-2 text-sm text-destructive">{downloadError}</p>}
    </section>
  );
}
