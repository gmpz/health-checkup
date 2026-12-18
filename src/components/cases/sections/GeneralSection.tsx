"use client";
import { Button } from "@/components/ui/button";
import type { SectionProps, FormErrors } from "@/lib/checkupTypes";
import { Input } from "@/components/ui/input";
import { GENDER } from "@/lib/checkupLabels";
import { cn } from "@/lib/utils";

export default function GeneralSection({ form, set, errors }: SectionProps & { errors: FormErrors }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div>
        <label className="field-label" htmlFor="patient_ref">
          เลขลงทะเบียน / visit_id / HN <span aria-hidden="true" className="text-destructive">*</span>
        </label>
        <Input
          id="patient_ref"
          aria-required="true"
          value={form.patient_ref}
          onChange={(e) => set({ patient_ref: e.target.value })}
          placeholder="เช่น HN-680231"
          className="mt-1.5 h-8 text-sm font-normal leading-5 md:text-sm"
        />
        {errors.patient_ref && <p className="mt-1 text-[11.5px] text-rose-600">{errors.patient_ref}</p>}
      </div>

      <div>
        <label className="field-label" htmlFor="age">อายุ (ปี) <span aria-hidden="true" className="text-destructive">*</span></label>
        <Input id="age" type="number" min={0} max={120} aria-required="true" value={form.age}
          onChange={(e) => set({ age: e.target.value })} placeholder="45"
          className="mt-1.5 h-8 text-sm font-normal leading-5 md:text-sm" />
        {errors.age && <p className="mt-1 text-[11.5px] text-rose-600">{errors.age}</p>}
      </div>

      <div>
        <p className="field-label">เพศ <span aria-hidden="true" className="text-destructive">*</span></p>
        <div role="group" aria-label="เพศ (จำเป็น)" className="mt-1.5 flex w-full gap-2">
          {(["male", "female"] as const).map((key) => (
            <Button variant="outline"
              key={key}
              type="button"
              onClick={() => set({ gender: key })}
              className={cn(
                "h-8 min-w-0 flex-1 justify-start border text-sm font-normal leading-5 transition-colors",
                form.gender === key
                  ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/25"
                  : "bg-transparent hover:bg-transparent dark:bg-transparent border-border text-foreground/65 hover:border-primary/40"
              )}
            >
              {GENDER[key]}
            </Button>
          ))}
        </div>
        {errors.gender && <p className="mt-1 text-[11.5px] text-rose-600">{errors.gender}</p>}
      </div>

    </div>
  );
}
