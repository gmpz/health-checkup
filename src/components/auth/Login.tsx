"use client";

import { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import Brand from '@/components/Brand';
import { Button } from '@/components/ui/button';
import { Combobox, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem, ComboboxEmpty } from '@/components/ui/combobox';
import type { ServiceUnit } from '@/lib/serviceUnits';

import { DEMO_ACCOUNTS } from '@/lib/demoAccounts';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';

const label = (unit: ServiceUnit) => `${unit.code} · ${unit.name}`;
export default function Login({ onLogin, demo }: { onLogin: (code: string, demoAccountId?: string) => Promise<void>; demo: boolean }) {
  const [selected, setSelected] = useState<ServiceUnit | null>(null);
  const [accountId, setAccountId] = useState('demo-user');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [units, setUnits] = useState<ServiceUnit[]>([]);
  const [loadingUnits, setLoadingUnits] = useState(true);
  const [unitError, setUnitError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    async function loadUnits() {
      try {
        const response = await fetch('/api/service-units', { signal: controller.signal, cache: 'no-store' });
        const result: unknown = await response.json();
        if (!response.ok || !Array.isArray(result)) throw new Error('โหลดรายชื่อหน่วยบริการไม่สำเร็จ กรุณาลองใหม่');
        setUnits(result as ServiceUnit[]);
      } catch (cause) {
        if (!controller.signal.aborted) setUnitError(cause instanceof Error ? cause.message : 'โหลดรายชื่อหน่วยบริการไม่สำเร็จ');
      } finally {
        if (!controller.signal.aborted) setLoadingUnits(false);
      }
    }
    void loadUnits();
    return () => controller.abort();
  }, []);
  async function login() {
    if (!selected || busy) return;
    setBusy(true); setError('');
    try { await onLogin(selected.code, demo ? accountId : undefined); }
    catch (e) { setError(e instanceof Error ? e.message : 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองอีกครั้ง'); }
    finally { setBusy(false); }
  }
  return (
    <main className="grid min-h-[calc(100dvh-40px)] place-items-center bg-content px-4 py-6 sm:px-5 sm:py-10">
      <div className="grid w-full min-w-0 max-w-4xl overflow-hidden rounded-xl border border-border bg-card shadow-sm md:grid-cols-[0.85fr_1fr]">
        <section className="flex flex-col justify-between gap-6 border-b border-border bg-background p-5 sm:p-7 md:border-b-0 md:border-r md:p-10">
          <Brand />
          <div className="space-y-4">
            <span className="inline-flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary"><ShieldCheck className="size-6" /></span>
            <h1 className="text-2xl font-semibold leading-relaxed text-foreground">ข้อมูลตรวจสุขภาพ<br />สำหรับหน่วยบริการของคุณ</h1>
            <p className="text-sm leading-7 text-muted-foreground">เลือกหน่วยบริการ แล้วเข้าสู่ระบบผ่านบัญชี OAuth ของคุณ เพื่อจัดการเคสและติดตามผลตรวจสุขภาพ</p>
          </div>
          <p className="text-xs leading-6 text-muted-foreground">เข้าใช้งานได้เมื่อรหัสหน่วยบริการในบัญชีตรงกับหน่วยบริการที่เลือก</p>
        </section>
        <section className="min-w-0 space-y-6 p-5 sm:p-7 md:p-10">
          <div><p className="eyebrow">เข้าสู่ระบบ HealthCheck</p><h2 className="mt-2 text-xl font-semibold">เลือกหน่วยบริการ</h2><p className="mt-2 text-sm text-muted-foreground">ค้นหาด้วยรหัสหรือชื่อ แล้วเลือกจากรายการ</p></div>
          <div className="space-y-2">
            <label htmlFor="login-unit" className="field-label">หน่วยบริการ</label>
            <Combobox items={units} value={selected} onValueChange={value => { setSelected(value); setError(''); }} itemToStringLabel={label} disabled={busy || loadingUnits || !!unitError}
              onInputValueChange={(_, details) => { if (details.reason === 'input-change' || details.reason === 'input-clear') { setSelected(null); setError(''); } }}>
              <ComboboxInput id="login-unit" placeholder={loadingUnits ? 'กำลังโหลดหน่วยบริการ...' : 'พิมพ์รหัสหรือชื่อหน่วยบริการ'} showClear disabled={busy || loadingUnits || !!unitError} className="h-11 w-full" />
              <ComboboxContent><ComboboxEmpty className="p-4 text-sm text-muted-foreground">ไม่พบหน่วยบริการ</ComboboxEmpty><ComboboxList>{(unit: ServiceUnit) => <ComboboxItem key={unit.code} value={unit}><span className="min-w-0"><span className="block text-sm">{unit.name}</span><span className="text-xs text-muted-foreground">รหัส {unit.code}</span></span></ComboboxItem>}</ComboboxList></ComboboxContent>
            </Combobox>
          </div>
          {unitError && <p role="alert" className="text-sm text-destructive">{unitError}</p>}
          {demo && <div className="space-y-2">
            <label htmlFor="demo-identity" className="font-medium text-foreground">จำลองบัญชีที่ OAuth ส่งกลับมา (เฉพาะทดลอง)</label>
            <NativeSelect id="demo-identity" value={accountId} disabled={busy} onChange={e => { setAccountId(e.target.value); setError(''); }}>
              {DEMO_ACCOUNTS.map(account => <NativeSelectOption key={account.id} value={account.id}>{account.full_name} · {account.role} · {account.service_unit_code}</NativeSelectOption>)}
            </NativeSelect>
          </div>}
          {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm leading-6 text-destructive">{error}</p>}
          <div className="space-y-3"><Button className="h-11 w-full" disabled={!selected || busy || !demo} onClick={() => void login()}>{busy ? 'กำลังตรวจสอบหน่วยบริการ...' : demo ? 'เข้าสู่ระบบด้วย OAuth (ทดลอง)' : 'เข้าสู่ระบบด้วย OAuth'}{!busy && <ArrowRight className="size-4" />}</Button><p role="status" className="text-center text-xs text-muted-foreground">{!selected ? 'เลือกหน่วยบริการเพื่อเปิดปุ่มเข้าสู่ระบบ' : 'ระบบจะตรวจรหัสหน่วยบริการหลังยืนยันบัญชี'}</p></div>
        </section>
      </div>
    </main>
  );
}
