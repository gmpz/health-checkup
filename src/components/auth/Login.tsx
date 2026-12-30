"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, ClipboardList, HeartPulse, LoaderCircle, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Combobox, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem, ComboboxEmpty } from '@/components/ui/combobox';
import type { ServiceUnit } from '@/lib/serviceUnits';

import { DEMO_ACCOUNTS } from '@/lib/demoAccounts';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';

const authMessages: Record<string, string> = {
  state: 'คำขอเข้าสู่ระบบหมดอายุหรือไม่ถูกต้อง กรุณาเริ่มใหม่',
  denied: 'ยกเลิกการยืนยันตัวตน หรือผู้ให้บริการปฏิเสธคำขอ',
  code: 'ไม่ได้รับรหัสยืนยันตัวตน กรุณาเข้าสู่ระบบใหม่',
  unit: 'หน่วยบริการที่เลือกไม่เปิดใช้งานแล้ว กรุณาเลือกใหม่',
  identity: 'ไม่สามารถเข้าใช้หน่วยบริการนี้ได้ กรุณาตรวจสอบสังกัดใน Provider ID หรือสถานะบัญชีกับผู้ดูแลระบบ',
  provider: 'ติดต่อ Provider ID ไม่สำเร็จ กรุณาลองเข้าสู่ระบบใหม่',
  unavailable: 'ระบบเข้าสู่ระบบไม่พร้อมใช้งาน กรุณาลองอีกครั้ง',
};

const label = (unit: ServiceUnit) => `${unit.code} · ${unit.name}`;
export default function Login({ onLogin, demo }: { onLogin: (code: string, demoAccountId?: string) => Promise<void>; demo: boolean }) {
  const [selected, setSelected] = useState<ServiceUnit | null>(null);
  const [accountId, setAccountId] = useState('demo-user');
  const [busy, setBusy] = useState(false);
  // Login mounts after AuthProvider has checked the session in the browser.
  const [error, setError] = useState(() => {
    if (typeof window === 'undefined') return '';
    const reason = new URL(window.location.href).searchParams.get('auth_error');
    return reason ? authMessages[reason] ?? 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่' : '';
  });
  const [units, setUnits] = useState<ServiceUnit[]>([]);
  const [loadingUnits, setLoadingUnits] = useState(true);
  const [unitError, setUnitError] = useState('');
  useEffect(() => {
    const url = new URL(window.location.href);
    const authError = url.searchParams.get('auth_error');

    if (authError) {
      url.searchParams.delete('auth_error');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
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
  async function providerLogin() {
    if (!selected || busy) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth/providerid', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ unitCode: selected.code }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'เริ่ม OAuth ไม่สำเร็จ');
      window.location.assign(result.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'เริ่ม OAuth ไม่สำเร็จ');
      setBusy(false);
    }
  }
  return (
    <main className="flex min-h-dvh flex-col bg-content">
      <div className="mx-auto grid w-full max-w-6xl flex-1 content-center gap-7 px-4 py-8 sm:px-8 sm:py-12 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-16">
        <section aria-labelledby="login-heading" className="hidden min-w-0 sm:block">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-primary">
            <HeartPulse className="size-4" aria-hidden="true" /> HealthCheck
          </span>
          <h1 id="login-heading" className="text-3xl font-semibold leading-snug tracking-tight text-foreground sm:text-4xl lg:text-5xl lg:leading-tight">
            ดูแลข้อมูลสุขภาพ<span className="block text-primary">อย่างเป็นระบบ</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
            พื้นที่ทำงานสำหรับหน่วยบริการ เพื่อบันทึกเคสตรวจสุขภาพ จัดการรายการตรวจ และติดตามผลในที่เดียว
          </p>
          <ul className="mt-8 hidden space-y-5 lg:block">
            {[
              { icon: ClipboardList, title: 'บันทึกและจัดการเคส', description: 'รวบรวมข้อมูลการรับบริการและรายการตรวจสุขภาพ' },
              { icon: HeartPulse, title: 'ติดตามผลตรวจสุขภาพ', description: 'ดูผลตรวจและสถานะของแต่ละเคสได้สะดวก' },
              { icon: ShieldCheck, title: 'เข้าใช้งานด้วย Provider ID', description: 'ยืนยันตัวตนและตรวจสอบสิทธิ์ตามหน่วยบริการ' },
            ].map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" aria-hidden="true" /></span>
                <div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <Card className="w-full min-w-0 gap-0 rounded-2xl border border-border py-0 shadow-sm ring-0">
          <CardContent className="flex flex-col justify-center gap-6 p-5 sm:gap-8 sm:p-8 lg:min-h-[560px] lg:px-10 lg:py-12">
            <div className="flex flex-col items-center gap-4 text-center lg:mb-2 lg:gap-5">
              <Image src="/moph-logo.png" alt="ตรากระทรวงสาธารณสุข" width={460} height={461} priority className="size-20 shrink-0 object-contain sm:size-24 lg:size-28" />
              <div className="min-w-0">
                <p className="text-base font-semibold leading-relaxed text-foreground">สำนักงานสาธารณสุขจังหวัดปทุมธานี</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">ระบบบันทึกข้อมูลตรวจสุขภาพ · HealthCheck</p>
              </div>
            </div>
            <div className="space-y-2.5">
              <label htmlFor="login-unit" className="text-sm font-medium">หน่วยบริการ <span className="text-destructive" aria-hidden="true">*</span></label>
              <Combobox items={units} value={selected} onValueChange={value => { setSelected(value); setError(''); }} itemToStringLabel={label} disabled={busy || loadingUnits || !!unitError}
                onInputValueChange={(_, details) => { if (details.reason === 'input-change' || details.reason === 'input-clear') { setSelected(null); setError(''); } }}>
                <ComboboxInput id="login-unit" aria-describedby="login-unit-help" aria-required="true" placeholder={loadingUnits ? 'กำลังโหลดหน่วยบริการ...' : 'ค้นหารหัสหรือชื่อหน่วยบริการ'} showClear disabled={busy || loadingUnits || !!unitError} className="h-12 w-full rounded-lg bg-background/40 [&_input]:text-base" />
                <ComboboxContent className="min-w-0"><ComboboxEmpty className="p-4 text-sm text-muted-foreground">ไม่พบหน่วยบริการ</ComboboxEmpty><ComboboxList>{(unit: ServiceUnit) => <ComboboxItem key={unit.code} value={unit} className="min-h-12 py-2"><span className="min-w-0 break-words"><span className="block text-sm">{unit.name}</span><span className="text-xs text-muted-foreground">รหัส {unit.code}</span></span></ComboboxItem>}</ComboboxList></ComboboxContent>
              </Combobox>
              <p id="login-unit-help" className="text-xs leading-5 text-muted-foreground">ค้นหาด้วยรหัสหรือชื่อ แล้วเลือกหน่วยบริการจากรายการ</p>
            </div>
            {unitError && <p role="alert" className="text-sm leading-6 text-destructive">{unitError}</p>}
            {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm leading-6 text-destructive">{error}</p>}
            <div className="space-y-3">
              <Button className="h-auto min-h-12 w-full gap-2 whitespace-normal rounded-lg px-4 py-3 text-sm" disabled={!selected || busy} onClick={() => void providerLogin()}>
                {busy ? <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <ShieldCheck className="size-4" aria-hidden="true" />}
                {busy ? 'กำลังดำเนินการ...' : 'เข้าสู่ระบบด้วย Provider ID'}
                {!busy && <ArrowRight className="size-4" aria-hidden="true" />}
              </Button>
              <p role="status" className="text-center text-xs leading-5 text-muted-foreground">{!selected ? 'กรุณาเลือกหน่วยบริการก่อนเข้าสู่ระบบ' : 'ระบบจะพาคุณไปยืนยันตัวตนผ่าน Provider ID'}</p>
            </div>
            {demo && <div className="space-y-3 rounded-xl border border-dashed border-border bg-muted/50 p-4">
              <p className="text-xs font-semibold text-primary">โหมดทดลองใช้งาน</p>
              <label htmlFor="demo-identity" className="block text-sm font-medium">เลือกบัญชีเดโม่</label>
              <NativeSelect id="demo-identity" className="w-full min-w-0 [&_select]:h-12 [&_select]:text-base" value={accountId} disabled={busy} onChange={e => { setAccountId(e.target.value); setError(''); }}>
                {DEMO_ACCOUNTS.map(account => <NativeSelectOption key={account.id} value={account.id}>{account.full_name} · {account.role} · {account.service_unit_code}</NativeSelectOption>)}
              </NativeSelect>
              <Button variant="outline" className="h-auto min-h-11 w-full whitespace-normal py-2" disabled={!selected || busy} onClick={() => void login()}>เข้าสู่ระบบด้วยบัญชีเดโม่</Button>
              <p className="text-xs leading-6 text-muted-foreground">เลือกหน่วยบริการให้ตรงกับรหัสของบัญชีเดโม่</p>
            </div>}
          </CardContent>
        </Card>
      </div>
      <footer className="hidden px-4 pb-6 text-center text-xs leading-6 text-muted-foreground sm:block sm:px-8">
        HealthCheck · ระบบบันทึกข้อมูลตรวจสุขภาพ
      </footer>
    </main>
  );
}
