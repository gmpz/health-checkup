import { cn } from "@/lib/utils";

const TONES = {
  primary: "bg-primary/10 text-primary",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  sky: "bg-sky-50 text-sky-600",
};

export default function StatCard({ label, value, hint, icon: Icon, tone = "primary", onClick, selected = false }: { label: string; value: React.ReactNode; hint?: string; icon?: import("lucide-react").LucideIcon; tone?: keyof typeof TONES; onClick?: () => void; selected?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={cn("surface w-full p-5 text-left transition-colors duration-200 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary", selected && "bg-primary/5")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12.5px] font-medium text-muted-foreground">{label}</p>
          <p className="mt-1.5 font-heading text-[30px] font-semibold leading-none tracking-tight text-foreground">
            {value}
          </p>
        </div>
        {Icon && (
          <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", TONES[tone])}>
            <Icon className="h-[17px] w-[17px]" strokeWidth={1.9} />
          </span>
        )}
      </div>
      {hint && <p className="mt-3 text-[11.5px] leading-snug text-muted-foreground">{hint}</p>}
    </button>
  );
}
