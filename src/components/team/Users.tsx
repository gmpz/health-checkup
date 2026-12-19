"use client";
import { useEffect, useState } from 'react';
import { formatThaiDateTime } from '@/lib/formatDate';
import StatusPill from '@/components/cases/StatusPill';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { useCheckup } from '@/lib/CheckupContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { ListPagination } from '@/components/ui/list-pagination';

export default function Users() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const { users, activities, loading, error, reload } = useCheckup();
  useEffect(() => {
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void reload(); }, 15000);
    return () => window.clearInterval(timer);
  }, [reload]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const visible = users.filter(member => `${member.full_name} ${member.position ?? ''} ${member.service_unit} ${member.service_unit_code}`.toLowerCase().includes(search.trim().toLowerCase()));
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / pageSize)));
  const pageUsers = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  return <div className="min-w-0 space-y-5">
    <div><h1 className="text-2xl font-semibold">ผู้ใช้งาน</h1><p className="mt-1 text-sm text-muted-foreground">{isAdmin ? 'สมาชิกทุกหน่วยบริการ' : `สมาชิกหน่วยบริการ ${user.service_unit} · รหัส ${user.service_unit_code}`}</p></div>
    <section className="surface overflow-hidden">
      <div className="border-b border-border p-4"><Input aria-label="ค้นหาผู้ใช้งาน" placeholder="ค้นหาชื่อ ตำแหน่ง หรือหน่วยบริการ" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="max-w-sm" /></div>
      {loading ? <p role="status" className="p-6">กำลังโหลด...</p> : error ? <div role="alert" className="space-y-3 p-6"><p className="text-destructive">{error}</p><Button onClick={() => void reload()}>ลองอีกครั้ง</Button></div> : <div className="p-4 sm:p-5"><div className="space-y-3 xl:hidden">{pageUsers.map(member => <article key={member.id} className="min-w-0 space-y-3 rounded-xl border border-border p-4 text-sm"><div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h2 className="break-words font-semibold">{member.full_name}{member.id === user.id && <span className="ml-2 text-xs text-primary">(คุณ)</span>}</h2><p className="break-words text-muted-foreground">{member.position || '—'} · {member.role}</p></div><StatusPill tone={member.logged_in ? 'green' : 'slate'}>{member.logged_in ? `เข้าสู่ระบบอยู่ (${member.active_sessions})` : 'ไม่ได้เข้าสู่ระบบ'}</StatusPill></div>{isAdmin && <p className="break-words">{member.service_unit} · {member.service_unit_code}</p>}<p className="text-muted-foreground">ใช้งานล่าสุด {formatThaiDateTime(member.last_seen_at)}</p><div className="flex flex-wrap items-center justify-between gap-2"><span>{activities.filter(item => item.actor_id === member.id).length} รายการ</span><Button variant="outline" nativeButton={false} render={<Link href={`/activity?user=${encodeURIComponent(member.id)}`} />}>ดูกิจกรรม</Button></div></article>)}{!visible.length && <p className="py-8 text-center text-muted-foreground">ไม่พบผู้ใช้งาน</p>}</div><div className="hidden xl:block"><Table>
        <TableHeader><TableRow><TableHead>ผู้ใช้งาน</TableHead><TableHead>ตำแหน่ง</TableHead><TableHead>สิทธิ์</TableHead>{isAdmin && <TableHead>หน่วยบริการ</TableHead>}<TableHead>สถานะ Login</TableHead><TableHead>ใช้งานล่าสุด</TableHead><TableHead>กิจกรรม</TableHead><TableHead><span className="sr-only">ดูประวัติ</span></TableHead></TableRow></TableHeader>
        <TableBody>{pageUsers.map(member => <TableRow key={member.id}>
          <TableCell><span className="font-medium">{member.full_name}</span>{member.id === user.id && <span className="ml-2 text-xs text-primary">(คุณ)</span>}</TableCell>
          <TableCell className="text-muted-foreground">{member.position || '—'}</TableCell>
          <TableCell>{member.role}</TableCell>
          {isAdmin && <TableCell><p>{member.service_unit}</p><p className="text-xs text-muted-foreground">{member.service_unit_code}</p></TableCell>}
          <TableCell><StatusPill tone={member.logged_in ? 'green' : 'slate'}>{member.logged_in ? `เข้าสู่ระบบอยู่ (${member.active_sessions})` : 'ไม่ได้เข้าสู่ระบบ'}</StatusPill></TableCell>
          <TableCell className="whitespace-nowrap">{formatThaiDateTime(member.last_seen_at)}</TableCell>
          <TableCell>{activities.filter(item => item.actor_id === member.id).length} รายการ</TableCell>
          <TableCell className="text-right"><Button variant="outline" nativeButton={false} render={<Link href={`/activity?user=${encodeURIComponent(member.id)}`} />}>ดูกิจกรรม</Button></TableCell>
        </TableRow>)}{!visible.length && <TableRow><TableCell colSpan={isAdmin ? 8 : 7} className="py-10 text-center text-muted-foreground">ไม่พบผู้ใช้งาน</TableCell></TableRow>}</TableBody>
      </Table></div></div>}
      {!loading && !error && <ListPagination total={visible.length} page={currentPage} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />}
    </section>
    <p className="text-xs text-muted-foreground">สถานะอ้างอิง session ที่ยังไม่หมดอายุ อัปเดตทุก 15 วินาที การปิดแท็บไม่ใช่การออกจากระบบ</p>
  </div>;
}
