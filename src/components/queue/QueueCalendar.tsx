'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/AuthContext';
import { useCheckup } from '@/lib/CheckupContext';

type Day = { date: string; capacity: number };
const weekdays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
const today = new Date();
const initialMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

function monthDays(month: string) {
  const [year, number] = month.split('-').map(Number);
  const count = new Date(year, number, 0).getDate();
  return Array.from({ length: count }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, '0')}`;
    return { date, weekday: new Date(year, number - 1, index + 1).getDay(), number: index + 1 };
  });
}
function shiftMonth(month: string, offset: number) {
  const [year, number] = month.split('-').map(Number);
  const next = new Date(year, number - 1 + offset, 1);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
}
function validCapacity(value: string) {
  if (!/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number <= 100000 ? number : null;
}

export default function QueueCalendar() {
  const { user } = useAuth();
  const { reload } = useCheckup();
  const [month, setMonth] = useState(initialMonth);
  const [savedDays, setSavedDays] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [weekdaysSelected, setWeekdaysSelected] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [bulkCapacity, setBulkCapacity] = useState('30');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<'overwrite' | 'clear' | null>(null);
  const [singleCapacity, setSingleCapacity] = useState('');
  const days = useMemo(() => monthDays(month), [month]);
  const monthLabel = new Intl.DateTimeFormat('th-TH', { month: 'long', year: 'numeric' }).format(new Date(`${month}-01T12:00:00`));
  const matchingDays = days.filter(day => weekdaysSelected.includes(day.weekday));
  const total = Object.values(savedDays).reduce((sum, capacity) => sum + capacity, 0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/queue?month=${month}`, { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        const data = await response.json() as { days?: Day[]; error?: string };
        if (!response.ok) throw new Error(data.error || 'โหลดตารางคิวไม่สำเร็จ');
        setSavedDays(Object.fromEntries((data.days || []).map(day => [day.date, day.capacity])));
      })
      .catch(err => { if (err.name !== 'AbortError') setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [month]);

  async function save(changes: Day[]) {
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/queue', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ month, days: changes }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'บันทึกไม่สำเร็จ');
      setSavedDays(current => ({ ...current, ...Object.fromEntries(changes.map(day => [day.date, day.capacity])) }));
      setConfirmation(null);
      setNotice(`บันทึกจำนวนคิว ${changes.length} วันแล้ว`);
      setSelectedDate(null);
      void reload();
    } catch (err) { setError(err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ'); }
    finally { setSaving(false); }
  }
  async function deleteDay(date: string) {
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/queue', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'ลบคิวไม่สำเร็จ');
      setSavedDays(current => { const next = { ...current }; delete next[date]; return next; });
      setNotice('ลบคิววันนี้แล้ว');
      setSelectedDate(null);
      void reload();
    } catch (err) { setError(err instanceof Error ? err.message : 'ลบคิวไม่สำเร็จ'); }
    finally { setSaving(false); }
  }
  async function clearMonth() {
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/queue', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ month }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'ล้างคิวไม่สำเร็จ');
      setSavedDays({}); setConfirmation(null); setNotice('ล้างคิวทั้งหมดของเดือนแล้ว'); void reload();
    } catch (err) { setError(err instanceof Error ? err.message : 'ล้างคิวไม่สำเร็จ'); }
    finally { setSaving(false); }
  }
  function applyBulk() {
    if (matchingDays.some(day => savedDays[day.date] !== undefined)) { setError(''); setConfirmation('overwrite'); }
    else void save(matchingDays.map(day => ({ date: day.date, capacity: validCapacity(bulkCapacity)! })));
  }
  function toggleWeekday(day: number) {
    setWeekdaysSelected(current => current.includes(day) ? current.filter(value => value !== day) : [...current, day]);
  }
  function changeMonth(next: string) {
    if (next < '2000-01' || next > '2200-12' || next === month) return;
    setLoading(true); setError(''); setNotice(''); setSelectedDate(null); setSavedDays({}); setMonth(next);
  }

  return <div className="mx-auto min-w-0 max-w-6xl space-y-6">
    <div><h1 className="text-2xl font-semibold">ตารางคิวรายเดือน</h1><p className="mt-1 text-sm text-muted-foreground">กำหนดจำนวนคิวที่เปิดให้บริการต่อวันสำหรับ {user.service_unit}</p></div>
    <section className="surface space-y-4 p-5 sm:p-6" aria-labelledby="bulk-title">
      <div><h2 id="bulk-title" className="font-semibold">ลงคิวแบบรวดเร็ว</h2><p className="mt-1 text-sm text-muted-foreground">เลือกวันในสัปดาห์และจำนวนคิว ระบบจะลงให้ทุกวันที่ตรงกันในเดือนที่แสดง รวมถึงวันที่เคยตั้งค่าไว้</p></div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="เลือกวันในสัปดาห์">{weekdays.map((label, day) => <label key={day} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"><Checkbox checked={weekdaysSelected.includes(day)} onCheckedChange={() => toggleWeekday(day)} aria-label={label} />{label}</label>)}</div>
      <div className="flex flex-wrap items-end gap-3"><label className="flex flex-col gap-2 text-sm"><span>จำนวนคิวต่อวัน</span><Input className="w-36" type="number" min="0" max="100000" step="1" value={bulkCapacity} onChange={event => setBulkCapacity(event.target.value)} /></label><Button disabled={loading || saving || matchingDays.length === 0 || validCapacity(bulkCapacity) === null} onClick={applyBulk}>{saving ? 'กำลังบันทึก...' : `ลงคิว ${matchingDays.length} วัน`}</Button><Button variant="destructive" disabled={loading || saving || Object.keys(savedDays).length === 0} onClick={() => { setError(''); setConfirmation('clear'); }}><Trash2 />ล้างทั้งหมดในเดือนนี้</Button></div>
    </section>
    <section className="surface space-y-4 p-4 sm:p-6" aria-label="ปฏิทินคิว">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">{monthLabel}</h2><p className="text-xs text-muted-foreground">เปิดรับคิว {Object.values(savedDays).filter(capacity => capacity > 0).length}/{days.length} วัน • รวม {total.toLocaleString('th-TH')} คิว</p></div><div className="flex items-center gap-2"><Button variant="outline" size="icon" aria-label="เดือนก่อน" disabled={month === '2000-01'} onClick={() => changeMonth(shiftMonth(month, -1))}><ChevronLeft /></Button><Input aria-label="เลือกเดือน" className="w-39" type="month" min="2000-01" max="2200-12" value={month} onChange={event => { if (/^\d{4}-(0[1-9]|1[0-2])$/.test(event.target.value)) changeMonth(event.target.value); }} /><Button variant="outline" size="icon" aria-label="เดือนถัดไป" disabled={month === '2200-12'} onClick={() => changeMonth(shiftMonth(month, 1))}><ChevronRight /></Button></div></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}{notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      {loading ? <p role="status" className="py-12 text-center text-muted-foreground">กำลังโหลดตารางคิว...</p> : <div className="overflow-x-auto pb-2" role="region" aria-label="ปฏิทินคิว เลื่อนแนวนอนได้บนจอแคบ" tabIndex={0}><div className="min-w-[700px]"><div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-muted-foreground">{weekdays.map(label => <div key={label} className="py-2">{label}</div>)}</div><div className="grid grid-cols-7 gap-2">{Array.from({ length: days[0].weekday }, (_, index) => <div key={`blank-${index}`} />)}{days.map(day => { const capacity = savedDays[day.date]; const closed = capacity === undefined || capacity === 0; return <div key={day.date} className={cn('min-h-20 rounded-lg border p-2 sm:min-h-25', closed ? 'border-border bg-card' : 'border-primary/15 bg-primary/5')}><div className="flex items-start justify-between gap-1"><span className={cn('text-xs font-semibold sm:text-sm', closed ? 'text-muted-foreground' : 'text-primary')}>{day.number}</span><Button variant="ghost" size="icon-xs" disabled={saving} aria-label={`แก้ไขคิววันที่ ${day.number} ${monthLabel}`} onClick={() => { setSelectedDate(day.date); setSingleCapacity(capacity === undefined ? '' : String(capacity)); setError(''); setNotice(''); }}><Pencil className="size-3.5" /></Button></div>{!closed && <Badge variant="secondary" className="mt-2 gap-1.5 bg-primary/10 text-primary"><span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />{capacity.toLocaleString('th-TH')} คิว</Badge>}</div>; })}</div></div></div>}
    </section>
    <Dialog open={confirmation !== null} onOpenChange={open => { if (!open && !saving) setConfirmation(null); }}>
      <DialogContent showCloseButton={!saving}>
        <DialogHeader><DialogTitle>{confirmation === 'clear' ? 'ล้างคิวทั้งหมดในเดือนนี้?' : 'ยืนยันการลงคิวทับข้อมูลเดิม?'}</DialogTitle>
          <DialogDescription>{confirmation === 'clear' ? `คิวทั้งหมด ${Object.keys(savedDays).length} วันในเดือน${monthLabel} จะถูกลบ` : `มีข้อมูลเดิม ${matchingDays.filter(day => savedDays[day.date] !== undefined).length} วันตรงกับวันที่เลือก จำนวนคิวเดิมรวมถึงที่แก้รายวันไว้จะถูกแทนที่ด้วย ${bulkCapacity} คิวต่อวันในเดือน${monthLabel}`}</DialogDescription>
        </DialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <DialogFooter><Button variant="outline" disabled={saving} onClick={() => setConfirmation(null)}>ยกเลิก</Button><Button variant="destructive" disabled={saving} onClick={() => { if (confirmation === 'clear') void clearMonth(); else void save(matchingDays.map(day => ({ date: day.date, capacity: validCapacity(bulkCapacity)! }))); }}>{saving ? 'กำลังดำเนินการ...' : confirmation === 'clear' ? 'ยืนยันล้างทั้งหมด' : 'ยืนยันลงคิวทับ'}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
    <Dialog open={selectedDate !== null} onOpenChange={open => { if (!open && !saving) { setSelectedDate(null); setError(''); } }}>
      <DialogContent showCloseButton={!saving}>
        <DialogHeader><DialogTitle>แก้ไขจำนวนคิว</DialogTitle><DialogDescription>{selectedDate ? `วันที่ ${Number(selectedDate.slice(-2))} ${monthLabel}` : ''} · {user.service_unit}</DialogDescription></DialogHeader>
        <form onSubmit={event => { event.preventDefault(); if (selectedDate && validCapacity(singleCapacity) !== null) void save([{ date: selectedDate, capacity: validCapacity(singleCapacity)! }]); }} className="space-y-4">
          <label className="block space-y-1.5 text-sm"><span>จำนวนคิวที่เปิดให้บริการ</span><Input autoFocus type="number" min="0" max="100000" step="1" value={singleCapacity} onChange={event => setSingleCapacity(event.target.value)} /></label>
          <p className="text-xs text-muted-foreground">ระบุ 0 หากไม่เปิดรับคิวในวันนั้น</p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>{selectedDate && savedDays[selectedDate] !== undefined && <Button type="button" variant="destructive" disabled={saving} onClick={() => void deleteDay(selectedDate)}><Trash2 />ลบคิววันนี้</Button>}<Button type="button" variant="outline" disabled={saving} onClick={() => setSelectedDate(null)}>ยกเลิก</Button><Button type="submit" disabled={saving || validCapacity(singleCapacity) === null}>{saving ? 'กำลังดำเนินการ...' : 'บันทึก'}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>;
}
