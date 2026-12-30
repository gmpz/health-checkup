"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import Brand from "@/components/Brand";
import { Button } from "@/components/ui/button";
import {
  Sheet, SheetClose, SheetContent, SheetDescription,
  SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { NAV_ITEMS } from "@/lib/navItems";
import { cn } from "@/lib/utils";

export default function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" className="size-11 lg:hidden" />}
        aria-label="เปิดเมนูหลัก"
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" showCloseButton={false} className="gap-0 bg-background">
        <SheetHeader className="relative border-b border-border p-5 pr-16">
          <Brand />
          <SheetTitle className="sr-only">เมนูหลัก</SheetTitle>
          <SheetDescription className="sr-only">เลือกหน้าที่ต้องการใช้งาน</SheetDescription>
          <SheetClose
            render={<Button variant="ghost" size="icon" className="absolute top-4 right-3 size-11" />}
            aria-label="ปิดเมนูหลัก"
          >
            <X className="size-5" />
          </SheetClose>
        </SheetHeader>
        <nav aria-label="เมนูหลักบนมือถือ" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = pathname === to || (to !== "/" && pathname.startsWith(`${to}/`));
            return (
              <Link
                key={to}
                href={to}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground/70 hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="size-5 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
