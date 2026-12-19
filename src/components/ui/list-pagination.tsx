"use client";

import { Button } from '@/components/ui/button';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from '@/components/ui/pagination';

export function ListPagination({ total, page, pageSize, onPageChange, onPageSizeChange }: {
  total: number; page: number; pageSize: number; onPageChange: (page: number) => void; onPageSizeChange: (size: number) => void;
}) {
  if (!total) return null;
  const pages = Math.ceil(total / pageSize);
  const current = Math.min(page, pages);
  const start = (current - 1) * pageSize + 1;
  const end = Math.min(current * pageSize, total);
  const numbers = Array.from({ length: pages }, (_, index) => index + 1).filter(number => number === 1 || number === pages || Math.abs(number - current) <= 1);
  return <div className="flex flex-col items-start gap-3 border-t sm:flex-row sm:flex-wrap sm:items-center sm:justify-between border-border px-4 py-3 text-sm text-muted-foreground">
    <div className="flex items-center gap-2">
      <span>แสดง {start}–{end} จาก {total}</span>
      <label className="flex items-center gap-2">ต่อหน้า
        <NativeSelect aria-label="จำนวนรายการต่อหน้า" size="sm" value={pageSize} onChange={event => onPageSizeChange(Number(event.target.value))}>
          {[10, 20, 50].map(size => <NativeSelectOption key={size} value={size}>{size}</NativeSelectOption>)}
        </NativeSelect>
      </label>
    </div>
    <Pagination className="mx-0 w-full justify-start sm:w-auto sm:justify-end" aria-label="เลือกหน้ารายการ">
      <PaginationContent>
        <PaginationItem><Button type="button" size="sm" variant="ghost" disabled={current === 1} onClick={() => onPageChange(current - 1)}>ก่อนหน้า</Button></PaginationItem>
        {numbers.map((number, index) => <PaginationItem key={number} className="flex items-center">
          {index > 0 && number - numbers[index - 1] > 1 && <PaginationEllipsis />}
          <Button type="button" size="icon-sm" variant={number === current ? 'outline' : 'ghost'} aria-label={`หน้า ${number}`} aria-current={number === current ? 'page' : undefined} onClick={() => onPageChange(number)}>{number}</Button>
        </PaginationItem>)}
        <PaginationItem><Button type="button" size="sm" variant="ghost" disabled={current === pages} onClick={() => onPageChange(current + 1)}>ถัดไป</Button></PaginationItem>
      </PaginationContent>
    </Pagination>
  </div>;
}
