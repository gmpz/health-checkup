"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useCheckup } from "@/lib/CheckupContext";
import type { CheckupPackage } from "@/lib/checkupTypes";
import { Textarea } from "@/components/ui/textarea";

const splitLines = (text: string) =>
  [...new Set(text.split("\n").map(line => line.trim()).filter(Boolean))];

export default function PackageDialog({ open, onOpenChange, pkg, onSaved }: {
  open: boolean; onOpenChange: (open: boolean) => void;
  pkg: CheckupPackage | null; onSaved: () => void;
}) {
  const { savePackage } = useCheckup();
  const [error, setError] = useState("");
  const [form, setForm] = useState(() => ({
    name: pkg?.name ?? "", min_age: String(pkg?.min_age ?? 18),
    max_age: String(pkg?.max_age ?? 120), items: (pkg?.items ?? []).join("\n"),
    abnormalities: (pkg?.abnormalities ?? []).join("\n"),
  }));
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<typeof form>) => setForm(f => ({ ...f, ...patch }));

  async function save() {
    if (saving) return;
    setError("");
    if (!form.name.trim()) {
      setError("กรุณากรอกชื่อแพ็กเกจ");
      return;
    }
    const min = Number(form.min_age);
    const max = Number(form.max_age);
    if (!form.min_age.trim() || !form.max_age.trim() || !Number.isInteger(min) || !Number.isInteger(max) || min < 0 || max > 120 || min > max) {
      setError("ระบุช่วงอายุเป็นจำนวนเต็ม 0–120 ปี โดยอายุต่ำสุดไม่เกินอายุสูงสุด");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      min_age: min,
      max_age: max,
      items: splitLines(form.items),
      abnormalities: splitLines(form.abnormalities),
      id: pkg?.id,
    };
    try {
      await savePackage(payload);
      onOpenChange(false);
      onSaved?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "บันทึกไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!saving) onOpenChange(value); }}>
      <DialogContent showCloseButton={!saving} className="max-h-[88vh] sm:max-w-lg overflow-y-auto rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-[17px]">
            {pkg ? "แก้ไขแพ็กเกจ" : "เพิ่มแพ็กเกจใหม่"}
          </DialogTitle>
          <DialogDescription className="text-[12.5px]">
            กำหนดช่วงอายุ รายการตรวจ และตัวเลือกความผิดปกติของแพ็กเกจนี้
          </DialogDescription>
        </DialogHeader>

        <form id="package-form" onSubmit={e => { e.preventDefault(); void save(); }} className="space-y-4 py-1">
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div>
            <label className="field-label" htmlFor="pkg-name">
              ชื่อแพ็กเกจ
            </label>
            <Input
              id="pkg-name"
              required
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="เช่น แพ็กเกจวัยทำงาน 30-39 ปี"
              className="mt-1.5 h-11 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label" htmlFor="pkg-min">
                อายุต่ำสุด (ปี)
              </label>
              <Input
                id="pkg-min"
                type="number"
                min={0}
                max={120}
                step={1}
                required
                value={form.min_age}
                onChange={(e) => set({ min_age: e.target.value })}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="pkg-max">
                อายุสูงสุด (ปี)
              </label>
              <Input
                id="pkg-max"
                type="number"
                min={0}
                max={120}
                step={1}
                required
                value={form.max_age}
                onChange={(e) => set({ max_age: e.target.value })}
                className="mt-1.5 h-11 rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="pkg-items">
              รายการตรวจ (บรรทัดละรายการ)
            </label>
            <Textarea
              id="pkg-items"
              value={form.items}
              onChange={(e) => set({ items: e.target.value })}
              rows={5}
              placeholder={"CBC\nFBS\nUrinalysis"}
              className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-[13px] outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="pkg-abn">
              ตัวเลือกความผิดปกติ (บรรทัดละรายการ)
            </label>
            <Textarea
              id="pkg-abn"
              value={form.abnormalities}
              onChange={(e) => set({ abnormalities: e.target.value })}
              rows={4}
              placeholder={"น้ำตาลในเลือดสูง\nไขมันในเลือดสูง"}
              className="mt-1.5 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-[13px] outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>
        </form>

        <DialogFooter>
          <Button disabled={saving} type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl">
            ยกเลิก
          </Button>
          <Button type="submit" form="package-form" disabled={saving} className="rounded-xl">
            {saving ? "กำลังบันทึก..." : "บันทึกแพ็กเกจ"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
