"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import Brand from "@/components/Brand";
import SideNav from "@/components/SideNav";
import MobileNav from "@/components/MobileNav";
import { useAuth } from "@/lib/AuthContext";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const initial = (user?.full_name || user?.email || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-[1800px]">
        <SideNav />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3 px-5 py-3 lg:px-10">
              <div className="flex min-w-0 items-center gap-3">
                <span className="lg:hidden">
                  <Brand compact />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold leading-tight text-foreground">
                    {user?.service_unit || "ยังไม่ระบุหน่วยบริการ"}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {user?.full_name || user?.email} · {user.role === 'admin' ? 'Admin' : 'User'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="hidden h-8 w-8 place-items-center rounded-full bg-primary/10 text-[12px] font-semibold text-primary sm:grid">
                  {initial}
                </span>
                <Button
                  aria-label="ออกจากระบบ"
                  variant="ghost"
                  size="sm"
                  className="rounded-lg text-muted-foreground hover:text-foreground"
                  onClick={() => logout()}
                >
                  <LogOut className="mr-1.5 h-4 w-4" />
                  <span className="hidden sm:inline">ออกจากระบบ</span>
                </Button>
              </div>
            </div>
            <MobileNav />
          </header>
          <main className="flex-1 min-w-0 bg-content px-4 pb-20 pt-6 sm:px-6 lg:px-8 xl:px-10">{children}</main>
        </div>
      </div>
    </div>
  );
}