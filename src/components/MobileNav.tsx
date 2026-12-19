"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/lib/navItems';
import { cn } from '@/lib/utils';
export default function MobileNav() {
  const pathname = usePathname();
  return <nav aria-label="เมนูหลักบนมือถือ" className="flex gap-1 overflow-x-auto px-4 pb-3 lg:hidden [scrollbar-width:thin]">{NAV_ITEMS.map(({to, label, icon: Icon}) => <Link key={to} href={to} aria-current={pathname === to ? 'page' : undefined} className={cn('flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring', pathname === to ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground')}><Icon className="size-4" />{label}</Link>)}</nav>;
}
