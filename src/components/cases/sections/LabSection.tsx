"use client";
import { Button } from "@/components/ui/button";
import type { SectionProps, ReferralUnit } from "@/lib/checkupTypes";
import { FlaskConical, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { LAB_ORDER, LAB_STATUS } from "@/lib/checkupLabels";
import { cn } from "@/lib/utils";

export default function LabSection({ form, set, referralUnits }: SectionProps & { referralUnits: ReferralUnit[] }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-2.5 sm:grid-cols-2">
        {([
          { value: false, label: "ไม่ส่งตรวจ Lab", hint: "ค่าเริ่มต้น", icon: FlaskConical },
          { value: true, label: "ส่งตรวจ Lab", hint: "ต้องระบุสถานะและหน่วยแม่ข่าย", icon: Send },
        ] as const).map((option) => {
          const active = form.lab_sent === option.value;
          const Icon = option.icon;
          return (
            <Button variant="outline"
              key={String(option.value)}
              type="button"
              onClick={() => set({ lab_sent: option.value })}
              className={cn(
                "h-auto whitespace-normal justify-start",
                "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                active
                  ? "border-primary bg-primary/5 ring-1 ring-primary/25"
                  : "bg-transparent hover:bg-transparent dark:bg-transparent border-border hover:border-primary/40"
              )}
            >
              <Icon
                className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground")}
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

      {form.lab_sent && (
        <div className="grid gap-4 rounded-2xl bg-secondary/40 p-4 sm:grid-cols-2">
          <div>
            <p className="field-label">สถานะการส่ง Lab</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {LAB_ORDER.map((key) => (
                <Button variant="outline"
                  key={key}
                  type="button"
                  onClick={() => set({ lab_status: key })}
                  className={cn(
                "h-auto whitespace-normal justify-start",
                    "rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors",
                    form.lab_status === key
                      ? "bg-primary text-primary-foreground"
                      : "bg-transparent hover:bg-transparent dark:bg-transparent text-foreground/60 ring-1 ring-border hover:text-foreground"
                  )}
                >
                  {LAB_STATUS[key].label}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="lab_referral_unit">
              ส่งไปยังหน่วยแม่ข่าย
            </label>
            <Input
              id="lab_referral_unit"
              list="referral-unit-options"
              value={form.lab_referral_unit}
              onChange={(e) => set({ lab_referral_unit: e.target.value })}
              placeholder="เลือกหรือพิมพ์ชื่อหน่วยแม่ข่าย"
              className="mt-1.5 h-11 rounded-xl bg-card"
            />
            <datalist id="referral-unit-options">
              {referralUnits.map((unit) => (
                <option key={unit.id} value={unit.name} />
              ))}
            </datalist>
          </div>
        </div>
      )}
    </div>
  );
}