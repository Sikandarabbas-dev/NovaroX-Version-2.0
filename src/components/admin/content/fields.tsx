"use client";

import { useId, type ReactNode } from "react";

// Small form building blocks for content editors (dark admin theme).

export function Field({
  label,
  hint,
  error,
  count,
  max,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  count?: number;
  max?: number;
  children: (props: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="adm-label">
          {label}
        </label>
        {max ? (
          <span className={`adm-num text-[11.5px] ${count !== undefined && count > max ? "text-[#fca5a5]" : "text-[var(--adm-faint)]"}`}>
            {count ?? 0}/{max}
          </span>
        ) : null}
      </div>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[12px] text-[var(--adm-faint)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-[12.5px] text-[#fca5a5]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Section({ title, description, children, actions }: { title: string; description?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="adm-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-white">{title}</h2>
          {description ? <p className="mt-1 text-[13px] text-[var(--adm-muted)]">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

/** Auto-growing textarea (CSS field-sizing where supported, a sensible minimum elsewhere). */
export const TEXTAREA = "adm-input min-h-[88px] resize-y [field-sizing:content] leading-relaxed";

export const FORMAT_HINT = (
  <>
    Formatting: <code className="text-[var(--adm-muted)]">**bold**</code>, <code className="text-[var(--adm-muted)]">[link text](/contact)</code> (links start with /, https:// or mailto:), and{" "}
    <code className="text-[var(--adm-muted)]">[[placeholder]]</code> for details still to confirm. HTML is not allowed.
  </>
);
