"use client";

import type { CaseFormData, CheckupPackage, ReferralUnit, FormErrors, LabStatusOption, LabResultOption } from "@/lib/checkupTypes";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import FormSection from "@/components/cases/FormSection";
import GeneralSection from "@/components/cases/sections/GeneralSection";
import ScreeningSection from "@/components/cases/sections/ScreeningSection";
import ExaminationSection from "@/components/cases/sections/ExaminationSection";
import { ageGroupFor, definitionsForAge, examMetrics, syncExams } from "@/lib/screening";
import { pickPackageForAge } from "@/lib/checkupApi";
import { cn } from "@/lib/utils";
import { normalizeCaseForm } from '@/lib/normalizeCaseForm';

const SECTION_TABS = [
  ['1', 'ข้อมูลทั่วไป'],
  ['2', 'อาการและการสัมผัสโรค'],
  ['3', 'ประวัติสุขภาพ'],
  ['4', 'พฤติกรรมเสี่ยง'],
  ['5', 'รายการตรวจ'],
] as const;

export default function CaseForm({
  initial,
  packages,
  referralUnits,
  labStatusOptions,
  labResultOptions,
  onSubmit,
  submitting,
  saveFeedback,
  submitLabel = "บันทึกเคส",
  onDelete,
}: { initial: CaseFormData; packages: CheckupPackage[]; referralUnits: ReferralUnit[]; labStatusOptions: LabStatusOption[]; labResultOptions: LabResultOption[]; onSubmit: (form: CaseFormData) => void; submitting: boolean; saveFeedback?: string; submitLabel?: string; onDelete?: React.ReactNode }) {
  const [form, setForm] = useState(() => normalizeCaseForm(initial, definitionsForAge(packages, initial.age, initial.gender)));
  const [errors, setErrors] = useState<FormErrors>({});
  const set = (patch: Partial<CaseFormData>) => setForm((current) => {
    const next = { ...current, ...patch };
    if (patch.age !== undefined || patch.gender !== undefined) {
      next.age_group = ageGroupFor(next.age)?.key;
      next.exam_records = syncExams(current.exam_records ?? [],next.age,next.gender,definitionsForAge(packages,next.age,next.gender));
    }
    if (patch.age !== undefined) {
      const pkg = pickPackageForAge(packages, next.age);
      next.package_id = pkg?.id ?? '';
      next.package_name = pkg?.name ?? '';
    }
    return normalizeCaseForm(next,definitionsForAge(packages,next.age,next.gender));
  });

  function handleSubmit() {
    const next: FormErrors = {};
    if (form.case_source !== 'mor_prom' && form.case_source !== 'walk_in') next.case_source = 'เลือกที่มาของเคส';
    if (!form.patient_ref.trim()) next.patient_ref = "กรอกเลขลงทะเบียน / HN";
    const ageNum = Number(form.age);
    if (form.age === "" || !Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120)
      next.age = "ระบุอายุ 0-120 ปี";
    if (form.gender !== "male" && form.gender !== "female") next.gender = "เลือกเพศ";
    if (!form.service_datetime || Number.isNaN(new Date(form.service_datetime).getTime())) next.service_datetime = "ระบุวันและเวลารับบริการ";

    setErrors(next);
    if (Object.keys(next).length) return;
    const pkg = pickPackageForAge(packages, form.age);
    onSubmit(normalizeCaseForm({ ...form, package_id: pkg?.id ?? '', package_name: pkg?.name ?? '', patient_ref: form.patient_ref.trim(), lab_referral_unit: form.lab_referral_unit.trim() },definitionsForAge(packages,form.age,form.gender)));
  }

  const definitions = definitionsForAge(packages,form.age,form.gender);
  const metrics = examMetrics(syncExams(form.exam_records ?? [],form.age,form.gender,definitions),definitions);
  const firstError = Object.values(errors)[0];

  return (
    <div className="space-y-4">
      <nav aria-label="ไปยังส่วนของแบบฟอร์ม" className="overflow-x-auto rounded-lg border border-border bg-card p-2">
        <div className="flex w-max min-w-full gap-1">
          {SECTION_TABS.map(([index, label]) => <a key={index} href={`#case-section-${index}`} onClick={event => { const section = document.getElementById(`case-section-${index}`); if (section) { event.preventDefault(); section.scrollIntoView({behavior: 'smooth', block: 'start'}); } }} className="rounded-md px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary sm:text-sm">{index}. {label}</a>)}
        </div>
      </nav>
      <FormSection index="1" title="ส่วนที่ 1 ข้อมูลทั่วไป" description="ข้อมูลตามแบบคัดกรอง">
        <div className="space-y-5">
          <div><p className="field-label">ที่มาของเคส <span aria-hidden="true" className="text-destructive">*</span></p><div role="group" aria-label="ที่มาของเคส (จำเป็น)" className="mt-2 flex flex-wrap gap-2">{([['mor_prom','หมอพร้อม'],['walk_in','Walk-in']] as const).map(([value,label])=><Button key={value} type="button" variant="outline" aria-pressed={form.case_source===value} onClick={()=>set({case_source:value})} className={cn('min-w-28 bg-transparent',form.case_source===value?'border-primary bg-primary text-primary-foreground':'')}>{label}</Button>)}</div>{errors.case_source && <p className="mt-1 text-xs text-destructive">{errors.case_source}</p>}</div>
          <GeneralSection form={form} set={set} errors={errors} />
          <ScreeningSection form={form} set={set} part={1} packageName={pickPackageForAge(packages, form.age)?.name} />
          <div><label className="field-label" htmlFor="service_datetime">วันและเวลารับบริการ <span aria-hidden="true" className="text-destructive">*</span></label>
            <input id="service_datetime" type="datetime-local" aria-required="true" value={form.service_datetime}
              onChange={e => set({service_datetime:e.target.value})}
              className="mt-1 block h-10 rounded-md border border-input bg-transparent px-3 text-sm" /></div>
        </div>
      </FormSection>
      <FormSection index="2" title="ส่วนที่ 2 อาการและการสัมผัสโรค" description="วันนี้ และ 14 วันที่ผ่านมา">
        <ScreeningSection form={form} set={set} part={2} />
      </FormSection>
      <FormSection index="3" title="ส่วนที่ 3 ประวัติสุขภาพ">
        <ScreeningSection form={form} set={set} part={3} />
      </FormSection>
      <FormSection index="4" title="ส่วนที่ 4 พฤติกรรมเสี่ยงและสุขภาพจิต" description="อายุ 13 ปีขึ้นไป">
        <ScreeningSection form={form} set={set} part={4} />
      </FormSection>

      <FormSection index="5" title="ส่วนที่ 5 รายการตรวจตามช่วงอายุ" description="บันทึกแต่ละรายการและผลสิ่งส่งตรวจเพิ่มเติมภายหลังได้">
        <ExaminationSection form={form} set={set} referralUnits={referralUnits} labStatusOptions={labStatusOptions} labResultOptions={labResultOptions} definitions={definitions} />
      </FormSection>

      <div className="sticky bottom-2 z-20 sm:bottom-4">
        <div className="surface flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between sm:pl-5">
          <p className="text-[11.5px] text-muted-foreground">
            {firstError ? <span className="text-rose-600">{firstError}</span> : saveFeedback ? <span role="status" className="font-medium text-emerald-700">{saveFeedback}</span> : metrics.pendingLabs ? `บันทึกแบบร่างได้ · รอผลสิ่งส่งตรวจ ${metrics.pendingLabs} รายการ` : metrics.ready ? "รายการตรวจครบแล้ว" : "บันทึกแบบร่างและกลับมากรอกผลภายหลังได้"}
          </p>
          <div className="flex w-full min-w-0 items-center justify-end gap-2 sm:w-auto">
            {onDelete}
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              size="lg"
              className="min-w-0 flex-1 rounded-xl sm:flex-none"
            >
              {submitting ? "กำลังบันทึก..." : submitLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
