"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { useCheckup } from "@/lib/CheckupContext";
import type { ReferralHospitalOption, ReferralUnit } from "@/lib/checkupTypes";

export default function ReferralUnits({ units, options, canEdit, canDelete = false, showUnit = false }: {
  units: ReferralUnit[]; options: ReferralHospitalOption[]; canEdit: boolean; canDelete?: boolean; showUnit?: boolean;
}) {
  const { addReferralHospital, removeReferralHospital } = useCheckup();
  const [open, setOpen] = useState(false);
  const [hoscode, setHoscode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const available = options.filter(option => !units.some(unit => unit.code === option.hoscode));

  async function add() {
    if (!canEdit || saving || !hoscode) return;
    setSaving(true); setError(""); setMessage("");
    try {
      await addReferralHospital(hoscode);
      setOpen(false); setHoscode("");
      setMessage("เพิ่มหน่วยแม่ข่ายเรียบร้อยแล้ว");
    } catch (e) {
      setError(e instanceof Error ? e.message : "เพิ่มไม่สำเร็จ กรุณาลองใหม่");
    } finally { setSaving(false); }
  }

  async function remove(unit: ReferralUnit) {
    if (!canDelete || saving || unit.source === "master" || !window.confirm(`ลบหน่วยแม่ข่าย ${unit.name}?`)) return;
    setSaving(true); setError(""); setMessage("");
    try { await removeReferralHospital(unit.id); setMessage("ลบหน่วยแม่ข่ายเรียบร้อยแล้ว"); }
    catch (e) { setError(e instanceof Error ? e.message : "ลบไม่สำเร็จ กรุณาลองใหม่"); }
    finally { setSaving(false); }
  }

  return (
    <section className="surface min-w-0 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-[15px] font-semibold tracking-tight text-foreground">หน่วยแม่ข่ายที่ส่งตรวจ Lab</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">รายชื่อนี้จะขึ้นเป็นตัวเลือกในช่อง “ส่งไปยังหน่วยแม่ข่าย”</p>
        </div>
        {canEdit && <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button type="button" className="shrink-0" />}><Plus className="h-4 w-4" /> เพิ่ม</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>เพิ่มหน่วยแม่ข่าย</DialogTitle>
              <DialogDescription>เลือกโรงพยาบาลประเภท 07 จากข้อมูล master</DialogDescription>
            </DialogHeader>
            <form onSubmit={event => { event.preventDefault(); void add(); }} className="space-y-4">
              <label htmlFor="referral-hospital" className="block text-sm font-medium">โรงพยาบาล</label>
              <NativeSelect className="w-full" id="referral-hospital" value={hoscode} onChange={event => setHoscode(event.target.value)} disabled={saving}>
                <NativeSelectOption value="">เลือกโรงพยาบาล</NativeSelectOption>
                {available.map(option => <NativeSelectOption key={option.hoscode} value={option.hoscode}>{option.hoscode} {option.hosname}</NativeSelectOption>)}
              </NativeSelect>
              {available.length === 0 && <p className="text-sm text-muted-foreground">เพิ่มโรงพยาบาลครบแล้ว</p>}
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>ยกเลิก</Button>
                <Button type="submit" disabled={!hoscode || saving}>บันทึก</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>}
      </div>
      {!canDelete && <p className="mt-3 text-xs text-muted-foreground">เพิ่มหน่วยแม่ข่ายให้หน่วยบริการของคุณได้ แต่ลบรายการไม่ได้</p>}
      {error && !open && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="mt-3 text-sm">{message}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {units.length === 0 && <p className="text-[12px] text-muted-foreground">ยังไม่มีรายชื่อหน่วยแม่ข่าย</p>}
        {units.map(unit => <span key={unit.id} className="inline-flex max-w-full flex-wrap items-center gap-1.5 break-words rounded-md bg-secondary px-3 py-1.5 text-[12px] text-foreground/70">
          {unit.name}
          <span className="text-[10px] text-muted-foreground">{unit.source === "master" ? "จากระบบ" : "เพิ่มเอง"}</span>
          {showUnit && <span className="text-[10px]">{unit.service_unit} ({unit.service_unit_code})</span>}
          {canDelete && unit.source === "custom" && <Button variant="ghost" size="icon-xs" disabled={saving} aria-label={`ลบหน่วยแม่ข่าย ${unit.name}`} type="button" onClick={() => void remove(unit)} className="text-muted-foreground transition-colors hover:text-rose-600"><Trash2 className="h-3 w-3" /></Button>}
        </span>)}
      </div>
    </section>
  );
}
