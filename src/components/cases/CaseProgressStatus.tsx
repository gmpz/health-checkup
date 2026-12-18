import type { caseProgress } from '@/lib/screening';

type Progress = ReturnType<typeof caseProgress>;

function progressTone(percent: number): string {
  if (percent < 40) return 'text-rose-700 dark:text-rose-300';
  if (percent < 80) return 'text-amber-700 dark:text-amber-300';
  if (percent < 100) return 'text-sky-700 dark:text-sky-300';
  return 'text-emerald-700 dark:text-emerald-300';
}

export default function CaseProgressStatus({ progress }: { progress: Progress }) {
  return <div aria-label="ความคืบหน้าเคส" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium">
    <span className={progressTone(progress.percent)}>รายการตรวจ {progress.percent}%</span>
    {progress.pendingLabs > 0 && <span className="text-amber-700 dark:text-amber-300"><span aria-hidden="true" className="mr-2 text-muted-foreground/50">·</span>รอผลสิ่งส่งตรวจ {progress.pendingLabs}</span>}
    <span className={progress.ready ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}><span aria-hidden="true" className="mr-2 text-muted-foreground/50">·</span>{progress.ready ? 'เคสสมบูรณ์' : 'ข้อมูลยังไม่ครบ'}</span>
  </div>;
}
