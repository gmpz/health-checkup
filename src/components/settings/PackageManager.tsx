"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { CheckupPackage, PackageExam } from "@/lib/checkupTypes";

const BADGE_COLORS: Record<PackageExam["labType"], string> = {
  "1": "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-300",
  "2": "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300",
  "3": "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-300",
  "4": "border-gray-200 bg-gray-100 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

export default function PackageManager({ packages }: { packages: CheckupPackage[] }) {
  return <section className="surface min-w-0 p-4 sm:p-6">
    <h2 className="font-heading text-[15px] font-semibold tracking-tight text-foreground">แพ็กเกจตรวจสุขภาพ</h2>
    <p className="mt-0.5 text-[12px] text-muted-foreground">รายการจาก tbl_package และ tbl_service_package ตามช่วงอายุ</p>
    {packages.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">ยังไม่มีแพ็กเกจ</p> :
      <Accordion className="mt-4">
        {packages.map(pkg => <AccordionItem key={pkg.id} value={pkg.id}>
          <AccordionTrigger>
            <span className="flex min-w-0 flex-col gap-0.5 text-left">
              <span className="break-words">{pkg.name}</span>
              <span className="text-xs font-normal text-muted-foreground">อายุ {pkg.max_age === 120 ? `${pkg.min_age} ปีขึ้นไป` : `${pkg.min_age}–${pkg.max_age} ปี`} · {pkg.exams?.length ?? 0} รายการตรวจ</span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <ol className="space-y-2 pl-5">
              {(pkg.exams ?? []).map(exam => <li key={exam.key} className="list-decimal break-words text-sm">
                <span>{exam.label}</span>
                <span className={`ml-2 inline-block rounded-md border px-1.5 py-0.5 text-xs ${BADGE_COLORS[exam.labType]}`}>{exam.serviceLab}</span>
              </li>)}
            </ol>
          </AccordionContent>
        </AccordionItem>)}
      </Accordion>}
  </section>;
}
