import { Activity } from "lucide-react";

export default function Brand({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Activity className="h-[18px] w-[18px]" strokeWidth={2.4} />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-heading text-[15px] font-semibold tracking-tight text-foreground">
            HealthCheck
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Case Records
          </span>
        </span>
      )}
    </div>
  );
}