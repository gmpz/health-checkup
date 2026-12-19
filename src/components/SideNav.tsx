"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "@/components/Brand";
import { NAV_ITEMS } from "@/lib/navItems";
import { cn } from "@/lib/utils";

export default function SideNav() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-[230px] xl:w-[258px] shrink-0 flex-col border-r border-border/70 bg-card/60 px-4 py-6 backdrop-blur-xl lg:flex">
      <div className="px-2">
        <Brand />
      </div>

      <nav className="mt-9 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              href={item.to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground/60 hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={active ? 2.3 : 1.9} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

    </aside>
  );
}