export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-[var(--adm-accent-2)]">{eyebrow}</p>
        ) : null}
        <h1 className="mt-2 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-white sm:text-[32px]">
          {title}
        </h1>
        {description ? (
          <div className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-[var(--adm-muted)]">{description}</div>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2.5">{actions}</div> : null}
    </header>
  );
}
