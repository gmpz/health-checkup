"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { GENDER } from "@/lib/checkupLabels";
import { caseProgress } from "@/lib/screening";
import { formatThaiDateTime } from "@/lib/formatDate";
import CaseProgressStatus from "./CaseProgressStatus";
import type { CheckupPackage } from '@/lib/checkupTypes';
import { packageNameForCase } from '@/lib/demoPackages';

export default function CaseRow({ item, packages, isAdmin = false }: { item: import("@/lib/checkupTypes").CheckupCase; packages: CheckupPackage[]; isAdmin?: boolean }) {
  const progress = caseProgress(item,packages);

  return (
    <Link
      href={`/cases/${item.id}`}
      className="group flex min-w-0 items-start justify-between gap-3 px-4 py-4 transition-colors hover:bg-secondary/30 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="break-all font-heading text-[14.5px] font-semibold tracking-tight text-foreground">
            {item.case_number}
          </span>
          <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
            {item.age} ปี · {item.gender ? GENDER[item.gender] : "-"}
          </span>
        </div>
        <p className="mt-1 break-words text-[12.5px] text-muted-foreground">{item.patient_name || item.patient_ref} · {packageNameForCase(item, packages)}</p>
        <p className="mt-0.5 break-words text-xs text-muted-foreground">HN / visit: {item.patient_ref} · {formatThaiDateTime(item.service_datetime)}</p>
        {isAdmin && <p className="mt-1 text-xs text-muted-foreground">{item.service_unit} · {item.service_unit_code}</p>}
        <div className="mt-2"><CaseProgressStatus progress={progress} /></div>
      </div>

      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  );
}
