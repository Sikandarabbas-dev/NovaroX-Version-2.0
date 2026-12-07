import type { ReactNode } from "react";
import { Reveal } from "./reveal";

type SectionHeadProps = {
  label: string;
  title: ReactNode;
  copy?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
  wide?: boolean;
  instant?: boolean;
  /** Bold heading style used on the Home, About and Contact pages. */
  strong?: boolean;
};

export function SectionHead({
  label,
  title,
  copy,
  tone = "light",
  className = "",
  wide = false,
  instant = false,
  strong = false,
}: SectionHeadProps) {
  const dark = tone === "dark";

  const head = (
    <>
      <p className={`section-label ${dark ? "!text-white/50" : ""}`}>{label}</p>
      <h2
        className={`mt-5 text-[clamp(1.9rem,3.2vw,2.85rem)] ${strong ? "font-bold leading-[1.06] tracking-[-0.035em]" : "font-tech font-normal leading-[1.08] tracking-[-0.01em]"} ${
          dark ? "text-white" : "text-navy"
        }`}
      >
        {title}
      </h2>
    </>
  );

  const copyBlock = copy ? (
    <div
      className={`max-w-md text-[15px] leading-relaxed lg:ml-auto ${
        dark ? "text-white/60" : "text-steel"
      }`}
    >
      {copy}
    </div>
  ) : null;

  return (
    <div className={`grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10 ${className}`}>
      {instant ? (
        <div className={wide ? "lg:col-span-8" : "lg:col-span-6"}>{head}</div>
      ) : (
        <Reveal className={wide ? "lg:col-span-8" : "lg:col-span-6"}>{head}</Reveal>
      )}
      {copy ? (
        instant ? (
          <div className={wide ? "lg:col-span-4" : "lg:col-span-5 lg:col-start-8"}>
            {copyBlock}
          </div>
        ) : (
          <Reveal delay={0.08} className={wide ? "lg:col-span-4" : "lg:col-span-5 lg:col-start-8"}>
            {copyBlock}
          </Reveal>
        )
      ) : null}
    </div>
  );
}
