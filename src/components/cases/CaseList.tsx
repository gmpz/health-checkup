"use client";

import { useState } from 'react';
import Link from 'next/link';
import { CircleCheck, ClipboardList, FlaskConical, Plus, Search, Clock3 } from 'lucide-react';
import { useCheckup } from '@/lib/CheckupContext';
import { caseProgress } from '@/lib/screening';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/AuthContext';
import CaseTable from './CaseTable';
import CaseRow from './CaseRow';
import StatCard from './StatCard';
import { ListPagination } from '@/components/ui/list-pagination';

type CaseFilter = 'all' | 'pendingLab' | 'ready' | 'incomplete';

export default function CaseList() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const { cases, packages, loading, error, reload } = useCheckup();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CaseFilter>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const caseStates = cases.map(item => caseProgress(item,packages));
  const visible = cases.filter(item => {
    const progress = caseProgress(item, packages);
    const matchesFilter = filter === 'all' || filter === 'pendingLab' && progress.pendingLabs > 0 || filter === 'ready' && progress.ready || filter === 'incomplete' && !progress.ready;
    return matchesFilter && `${item.case_number} ${item.patient_ref} ${item.patient_name ?? ''}`.toLowerCase().includes(query.toLowerCase());
  });
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / pageSize)));
  const pageCases = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const count = (value: number) => loading || error ? '—' : value;
  const chooseFilter = (next: CaseFilter) => {
    setFilter(next);
    setPage(1);
    document.getElementById('case-list-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">รายการเคส</h1>
          <p className="mt-1 text-sm text-muted-foreground">ติดตามรายการตรวจและผล Lab</p>
        </div>
        <Button nativeButton={false} render={<Link href="/cases/new" />}><Plus />บันทึกเคสใหม่</Button>
      </div>

      <div className="grid gap-3 min-[520px]:grid-cols-2 xl:grid-cols-4">
        <StatCard label="เคสทั้งหมด" value={count(cases.length)} hint={isAdmin ? "ทุกหน่วยบริการ" : "ในหน่วยบริการของคุณ"} icon={ClipboardList} selected={filter === 'all'} onClick={() => chooseFilter('all')} />
        <StatCard label="เคสที่ Lab ค้างผล" value={count(caseStates.filter(state => state.pendingLabs > 0).length)} hint="มีรายการ Lab ที่ยังไม่สรุปผล" icon={FlaskConical} tone="amber" selected={filter === 'pendingLab'} onClick={() => chooseFilter('pendingLab')} />
        <StatCard label="เคสสมบูรณ์" value={count(caseStates.filter(state => state.ready).length)} hint="ข้อมูลรายการตรวจและผล Lab ครบ" icon={CircleCheck} tone="primary" selected={filter === 'ready'} onClick={() => chooseFilter('ready')} />
        <StatCard label="ยังไม่ครบ" value={count(caseStates.filter(state => !state.ready).length)} hint="กลับมากรอกข้อมูลต่อได้" icon={Clock3} tone="sky" selected={filter === 'incomplete'} onClick={() => chooseFilter('incomplete')} />
      </div>

      <section id="case-list-results" aria-label="ค้นหาและรายการเคส" className="surface scroll-mt-4 overflow-hidden">
        <div className="border-b border-border p-4">
          <form role="search" onSubmit={e => { e.preventDefault(); setQuery(search.trim()); setPage(1); }} className="relative w-full md:max-w-lg">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input aria-label="ค้นหาเลขเคส เลขลงทะเบียน visit_id HN หรือชื่อ-สกุล" placeholder="เลขเคส / เลขลงทะเบียน / visit_id / HN / ชื่อ-สกุล แล้วกด Enter" value={search} onChange={e => { setSearch(e.target.value); if (!e.target.value.trim()) { setQuery(''); setPage(1); } }} className="h-10 bg-transparent pl-9 text-[13px]" />
          </form>
        </div>
        <div>
          {loading ? <p role="status" className="p-8 text-center">กำลังโหลด...</p> : error ? (
            <div role="alert" className="space-y-3 p-6 text-destructive"><p>{error}</p><Button onClick={() => void reload()}>ลองอีกครั้ง</Button></div>
          ) : visible.length ? <>
            <div className="divide-y divide-border xl:hidden">{pageCases.map(item => <CaseRow key={item.id} item={item} packages={packages} isAdmin={isAdmin} />)}</div>
            <div className="hidden xl:block"><CaseTable cases={pageCases} packages={packages} isAdmin={isAdmin} /></div>
          </> : (
            <p role="status" className="p-10 text-center text-muted-foreground">{query || filter !== 'all' ? 'ไม่พบเคสที่ตรงกับตัวกรองหรือการค้นหา' : 'ยังไม่มีเคส เริ่มต้นโดยบันทึกเคสใหม่'}</p>
          )}
        </div>
        {!loading && !error && <ListPagination total={visible.length} page={currentPage} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />}
      </section>
    </div>
  );
}
