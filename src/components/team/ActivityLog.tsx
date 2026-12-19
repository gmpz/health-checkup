"use client";
import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCheckup } from '@/lib/CheckupContext';
import { useAuth } from '@/lib/AuthContext';
import { formatThaiDateTime } from '@/lib/formatDate';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import StatusPill from '@/components/cases/StatusPill';
import type { ActivityAction } from '@/lib/backend';
import Link from 'next/link';
import { ListPagination } from '@/components/ui/list-pagination';

const ACTIONS = { create: 'เพิ่ม', update: 'แก้ไข', delete: 'ลบ', print: 'สั่งพิมพ์', download: 'ดาวน์โหลด PDF', login: 'เข้าสู่ระบบ', logout: 'ออกจากระบบ', expire: 'หมดอายุ' } as const;
const ENTITIES = { case: 'เคส', package: 'แพ็กเกจ', referral_unit: 'หน่วยแม่ข่าย', profile: 'ข้อมูลบัญชี / หน่วยบริการ', session: 'Session', queue_day: 'ตารางคิว' } as const;
const TONES = { create: 'green', update: 'blue', delete: 'red', print: 'blue', download: 'blue', login: 'green', logout: 'slate', expire: 'amber' } as const;

export default function ActivityLog() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const { users, activities, loading, error, reload } = useCheckup();
  const params = useSearchParams();
  const router = useRouter();
  const member = params.get('user') || 'all';
  const [action, setAction] = useState<ActivityAction | 'all'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const visible = activities.filter(item => (member === 'all' || item.actor_id === member) && (action === 'all' || item.action === action) && `${item.actor_name} ${item.entity_name} ${item.service_unit} ${item.service_unit_code}`.toLowerCase().includes(search.trim().toLowerCase()));
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / pageSize)));
  const pageActivities = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  return <div className="min-w-0 space-y-5">
    <div><h1 className="text-2xl font-semibold">บันทึกกิจกรรม</h1><p className="mt-1 text-sm text-muted-foreground">{isAdmin ? 'ประวัติการทำงานทุกหน่วยบริการและข้อมูลกลาง' : `ประวัติการทำงานใน ${user.service_unit} · รหัส ${user.service_unit_code}`}</p></div>
    <section className="surface overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:flex-wrap">
        <Input aria-label="ค้นหากิจกรรม" placeholder="ค้นหาชื่อผู้ทำหรือรายการ" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="w-full min-w-0 sm:max-w-xs" />
        <NativeSelect aria-label="กรองผู้ใช้งาน" value={member} onChange={e => { setPage(1); router.replace(e.target.value === 'all' ? '/activity' : `/activity?user=${encodeURIComponent(e.target.value)}`, {scroll:false}); }}>
          <NativeSelectOption value="all">ผู้ใช้งานทั้งหมด</NativeSelectOption>
          {users.map(item => <NativeSelectOption key={item.id} value={item.id}>{item.full_name}</NativeSelectOption>)}
          {member !== 'all' && !users.some(item => item.id === member) && <NativeSelectOption value={member}>ไม่พบผู้ใช้งานที่เลือก</NativeSelectOption>}
        </NativeSelect>
        <NativeSelect aria-label="กรองการทำงาน" value={action} onChange={e => { setAction(e.target.value as ActivityAction | 'all'); setPage(1); }}>
          <NativeSelectOption value="all">ทุกกิจกรรม</NativeSelectOption>
          {Object.entries(ACTIONS).map(([key, label]) => <NativeSelectOption key={key} value={key}>{label}</NativeSelectOption>)}
        </NativeSelect>
      </div>
      {loading ? <p role="status" className="p-6">กำลังโหลด...</p> : error ? <div role="alert" className="space-y-3 p-6"><p className="text-destructive">{error}</p><Button onClick={() => void reload()}>ลองอีกครั้ง</Button></div> : <div className="p-4 sm:p-5"><div className="space-y-3 xl:hidden">{pageActivities.map(item => <article key={item.id} className="min-w-0 space-y-2 rounded-xl border border-border p-4 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-muted-foreground">{formatThaiDateTime(item.occurred_at)}</span><StatusPill tone={TONES[item.action]}>{ACTIONS[item.action]}</StatusPill></div><p className="break-words font-medium">{item.actor_name} · {ENTITIES[item.entity]}</p><p className="break-words">{item.entity === 'case' && item.action !== 'delete' ? <Link href={`/cases/${item.entity_id}`} className="text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring">{item.entity_name}</Link> : item.entity_name}</p>{isAdmin && <p className="break-words text-xs text-muted-foreground">{item.service_unit} · {item.service_unit_code}</p>}</article>)}{!visible.length && <p className="py-8 text-center text-muted-foreground">{activities.length ? 'ไม่พบกิจกรรมที่ตรงกับตัวกรอง' : 'ยังไม่มีกิจกรรม ลองเพิ่ม แก้ไข หรือลบข้อมูลเพื่อดูประวัติที่นี่'}</p>}</div><div className="hidden xl:block"><Table>
        <TableHeader><TableRow><TableHead>วันและเวลา</TableHead><TableHead>ผู้ทำรายการ</TableHead><TableHead>การทำงาน</TableHead><TableHead>ประเภท</TableHead><TableHead>รายการ</TableHead>{isAdmin && <TableHead>หน่วยบริการเจ้าของข้อมูล</TableHead>}</TableRow></TableHeader>
        <TableBody>{pageActivities.map(item => <TableRow key={item.id}>
          <TableCell className="whitespace-nowrap text-muted-foreground">{formatThaiDateTime(item.occurred_at)}</TableCell>
          <TableCell>{item.actor_name}</TableCell><TableCell><StatusPill tone={TONES[item.action]}>{ACTIONS[item.action]}</StatusPill></TableCell><TableCell>{ENTITIES[item.entity]}</TableCell>
          <TableCell className="max-w-sm whitespace-normal break-words">{item.entity === 'case' && item.action !== 'delete' ? <Link href={`/cases/${item.entity_id}`} className="text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring">{item.entity_name}</Link> : item.entity_name}</TableCell>
          {isAdmin && <TableCell><p>{item.service_unit}</p><p className="text-xs text-muted-foreground">{item.service_unit_code}</p></TableCell>}
        </TableRow>)}{!visible.length && <TableRow><TableCell colSpan={isAdmin ? 6 : 5} className="py-10 text-center text-muted-foreground">{activities.length ? 'ไม่พบกิจกรรมที่ตรงกับตัวกรอง' : 'ยังไม่มีกิจกรรม ลองเพิ่ม แก้ไข หรือลบข้อมูลเพื่อดูประวัติที่นี่'}</TableCell></TableRow>}</TableBody>
      </Table></div></div>}
      {!loading && !error && <ListPagination total={visible.length} page={currentPage} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />}
    </section>
    <p className="text-xs text-muted-foreground">กิจกรรมเรียงจากใหม่ไปเก่า และยังคงอยู่แม้ลบรายการต้นทาง</p>
  </div>;
}
