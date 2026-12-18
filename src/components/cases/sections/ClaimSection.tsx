"use client";
import { Button } from "@/components/ui/button";
import type { SectionProps } from "@/lib/checkupTypes";
import { CLAIM, CLAIM_ORDER } from "@/lib/checkupLabels";
import { cn } from "@/lib/utils";

const SELECTED = {
  slate: "border-slate-300 bg-slate-100 text-slate-700",
  amber: "border-amber-300 bg-amber-50 text-amber-700",
  green: "border-emerald-300 bg-emerald-50 text-emerald-700",
  red: "border-rose-300 bg-rose-50 text-rose-700",
};

export default function ClaimSection({ form, set }: SectionProps) {
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {CLAIM_ORDER.map((key) => {
          const meta = CLAIM[key];
          const active = form.claim_status === key;
          return (
            <Button variant="outline"
              key={key}
              type="button"
              onClick={() => set({ claim_status: key })}
              className={cn(
                "h-auto whitespace-normal justify-start",
                "rounded-xl border px-3 py-3 text-[12.5px] font-medium transition-colors",
                active
                  ? SELECTED[meta.tone]
                  : "bg-transparent hover:bg-transparent dark:bg-transparent border-border text-foreground/60 hover:border-primary/40 hover:text-foreground"
              )}
            >
              {meta.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}