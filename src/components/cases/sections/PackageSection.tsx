"use client";
import { Button } from "@/components/ui/button";
import type { CheckupPackage } from "@/lib/checkupTypes";

import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { pickPackageForAge } from "@/lib/checkupApi";
import { cn } from "@/lib/utils";

export default function PackageSection({ packages, age, selectedId, onSelect }: { packages: CheckupPackage[]; age: string; selectedId: string; onSelect: (pkg: CheckupPackage) => void }) {
  const recommended = pickPackageForAge(packages, age);

  if (!packages.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-6 py-8 text-center">
        <p className="text-[13px] text-muted-foreground">ยังไม่มีแพ็กเกจในระบบ</p>
        <Link
          href="/settings"
          className="mt-2 inline-block text-[13px] font-medium text-primary hover:underline"
        >
          ดูข้อมูลแพ็กเกจในหน้าตั้งค่า
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recommended && (
        <div className="flex items-start gap-2 rounded-xl bg-accent/70 px-3.5 py-2.5 text-[12.5px] leading-snug text-accent-foreground">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            แนะนำ <span className="font-semibold">{recommended.name}</span> สำหรับอายุ {age} ปี
          </span>
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2">
        {packages.map((pkg) => {
          const selected = pkg.id === selectedId;
          const items = pkg.items || [];
          return (
            <Button variant="outline"
              key={pkg.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(pkg)}
              className={cn(
                "block h-auto w-full min-w-0 whitespace-normal font-normal",
                "rounded-2xl border p-4 text-left transition-all duration-200",
                selected
                  ? "border-primary bg-primary/[0.04] ring-1 ring-primary/30"
                  : "bg-transparent hover:bg-transparent dark:bg-transparent border-border hover:-translate-y-0.5 hover:border-primary/40"
              )}
            >
              <span className="flex w-full items-start justify-between gap-3">
                <span className="min-w-0 break-words text-[13.5px] font-semibold leading-snug text-foreground">{pkg.name}</span>
                {selected ? (
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                ) : (
                  <span className="h-5 w-5 shrink-0 rounded-full border border-border" />
                )}
              </span>
              <span className="mt-2 block text-[11.5px] leading-relaxed text-muted-foreground">
                อายุ {pkg.min_age}-{pkg.max_age} ปี · {items.length} รายการตรวจ
              </span>
              <span className="mt-2.5 flex flex-wrap gap-1">
                {items.slice(0, 4).map((item) => (
                  <span
                    key={item}
                    className={cn("max-w-full break-words rounded-md px-1.5 py-0.5 text-[10.5px] leading-normal text-foreground/60", selected && "bg-secondary")}
                  >
                    {item}
                  </span>
                ))}
                {items.length > 4 && (
                  <span className={cn("max-w-full break-words rounded-md px-1.5 py-0.5 text-[10.5px] leading-normal text-muted-foreground", selected && "bg-secondary")}>
                    +{items.length - 4}
                  </span>
                )}
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}