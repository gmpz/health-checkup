export default function FormSection({ index, title, description, action, children }: { index: string; title: string; description?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={`case-section-${index}`} className="surface scroll-mt-28 p-5 sm:p-6 lg:scroll-mt-20">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-[12px] font-semibold text-primary">
            {index}
          </span>
          <div>
            <h2 className="font-heading text-[15px] font-semibold leading-tight tracking-tight text-foreground">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{description}</p>
            )}
          </div>
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
