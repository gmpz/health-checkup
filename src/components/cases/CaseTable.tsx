import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { CheckupCase, CheckupPackage } from '@/lib/checkupTypes';
import { GENDER } from '@/lib/checkupLabels';
import { formatThaiDateTime } from '@/lib/formatDate';
import { caseProgress } from '@/lib/screening';
import { packageNameForCase } from '@/lib/demoPackages';

export default function CaseTable({ cases, packages, isAdmin }: { cases: CheckupCase[]; packages: CheckupPackage[]; isAdmin: boolean }) {
  return <div className="divide-y divide-border/70">
    {cases.map(item => {
      const progress = caseProgress(item,packages);
      return <Link key={item.id} href={`/cases/${item.id}`}
        className="group grid grid-cols-[minmax(0,1.4fr)_minmax(165px,.65fr)_minmax(150px,.55fr)_20px] items-center gap-5 px-6 py-5 transition-colors hover:bg-secondary/25 focus-visible:bg-secondary/25 focus-visible:outline-2 focus-visible:outline-primary">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-base font-semibold tracking-tight text-foreground group-hover:text-primary">{item.case_number}</span>
            <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-muted-foreground">{item.age} ปี · {item.gender ? GENDER[item.gender] : '-'}</span>
          </div>
          <p className="mt-1.5 truncate text-sm text-muted-foreground" title={`${item.patient_ref} · ${packageNameForCase(item, packages)}`}>
            {item.patient_ref} · {packageNameForCase(item, packages)} · {formatThaiDateTime(item.service_datetime)}
          </p>
          {isAdmin && <p className="mt-1 truncate text-xs text-muted-foreground" title={item.service_unit}>{item.service_unit} · {item.service_unit_code}</p>}
        </div>
        <div className="min-w-0 text-sm">
          <p className="text-xs text-muted-foreground">รายการตรวจ</p>
          <p className={progress.percent === 100 ? 'mt-1 font-semibold text-emerald-700 dark:text-emerald-300' : 'mt-1 font-semibold text-amber-700 dark:text-amber-300'}>{progress.completed}/{progress.total} · {progress.percent}%</p>
        </div>
        <div className="min-w-0 text-sm">
          <p className={progress.ready ? 'font-medium text-emerald-700 dark:text-emerald-300' : 'font-medium text-amber-700 dark:text-amber-300'}>{progress.ready ? 'เคสสมบูรณ์' : 'ข้อมูลยังไม่ครบ'}</p>
          {progress.pendingLabs > 0 && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">รอผลสิ่งส่งตรวจ {progress.pendingLabs}</p>}
        </div>
        <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </Link>;
    })}
  </div>;
}
