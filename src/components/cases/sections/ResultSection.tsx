"use client";

import type { CheckupPackage, SectionProps } from "@/lib/checkupTypes";
import { Button } from "@/components/ui/button";
import { Check, ShieldAlert, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function ResultSection({ form, set, packageObj }: SectionProps & { packageObj?: CheckupPackage }) {
  const options = [...new Set(packageObj?.abnormalities ?? [])];
  const findings = form.abnormal_findings || [];

  const toggle = (item: string) => {
    set({
      abnormal_findings: findings.includes(item)
        ? findings.filter((f) => f !== item)
        : [...findings, item],
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-2.5 sm:grid-cols-2">
        {([
          { value: "normal", label: "ปกติ", hint: "ไม่พบความผิดปกติ", icon: ShieldCheck },
          { value: "abnormal", label: "ผิดปกติ", hint: "ระบุสิ่งที่พบได้ด้านล่าง", icon: ShieldAlert },
        ] as const).map((option) => {
          const active = form.result_summary === option.value;
          const Icon = option.icon;
          return (
            <Button variant="outline"
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => set({ result_summary: option.value })}
              className={cn(
                "h-auto justify-start whitespace-normal gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                active
                  ? option.value === "normal"
                    ? "border-primary/60 bg-primary/5 ring-1 ring-primary/20 hover:bg-primary/10"
                    : "border-destructive/60 bg-destructive/5 ring-1 ring-destructive/20 hover:bg-destructive/10"
                  : "bg-transparent hover:bg-transparent dark:bg-transparent border-border hover:border-primary/40"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active
                    ? option.value === "normal"
                      ? "text-primary"
                      : "text-destructive"
                    : "text-muted-foreground"
                )}
                strokeWidth={2}
              />
              <span>
                <span className="block text-[13px] font-medium text-foreground">{option.label}</span>
                <span className="block text-[11px] text-muted-foreground">{option.hint}</span>
              </span>
            </Button>
          );
        })}
      </div>

      {form.result_summary === "abnormal" && (
        <div className="space-y-3 rounded-2xl bg-destructive/5 p-4">
          <div>
            <p className="field-label">สิ่งที่พบในแพ็กเกจนี้</p>
            {options.length === 0 ? (
              <p className="mt-1.5 text-[12px] text-muted-foreground">
                แพ็กเกจนี้ยังไม่ได้กำหนดตัวเลือกความผิดปกติ
              </p>
            ) : (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {options.map((item) => {
                  const active = findings.includes(item);
                  return (
                    <Button variant="outline"
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggle(item)}
                      className={cn(
                        "h-auto whitespace-normal gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors",
                        active
                          ? "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:text-destructive-foreground"
                          : "bg-transparent hover:bg-transparent dark:bg-transparent text-foreground/65 ring-1 ring-border hover:text-foreground"
                      )}
                    >
                      {active && <Check className="h-3 w-3" strokeWidth={3} />}
                      {item}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>
          <div>
            <label className="field-label" htmlFor="abnormal_other">
              อื่น ๆ (ระบุ)
            </label>
            <Input
              id="abnormal_other"
              value={form.abnormal_other}
              onChange={(e) => set({ abnormal_other: e.target.value })}
              placeholder="เช่น น้ำตาลในเลือดสูงเล็กน้อย ควรติดตามซ้ำ"
              className="mt-1.5 h-11 rounded-xl bg-card"
            />
          </div>
        </div>
      )}
    </div>
  );
}
