import Link from "next/link";
import { Fragment, type ReactNode } from "react";

// Contextual links inside article prose: brand-independent blue (#2563EB, 5.2:1 on white),
// always underlined, with distinct hover and keyboard-focus states.
export const PROSE_LINK =
  "font-medium text-[#2563EB] underline decoration-[#2563EB]/45 decoration-[1.5px] underline-offset-[3px] transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8] focus-visible:rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]";

const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

/** Renders the article inline markup: [text](href) links and **bold**. */
export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push(<Fragment key={key++}>{text.slice(last, i)}</Fragment>);
    if (m[1] && m[2]) {
      const href = m[2];
      if (href.startsWith("/")) {
        out.push(
          <Link key={key++} href={href} className={PROSE_LINK}>
            {m[1]}
          </Link>,
        );
      } else {
        out.push(
          <a key={key++} href={href} target="_blank" rel="noopener noreferrer" className={PROSE_LINK}>
            {m[1]}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>,
        );
      }
    } else if (m[3]) {
      out.push(
        <strong key={key++} className="font-semibold text-navy">
          {m[3]}
        </strong>,
      );
    }
    last = i + m[0].length;
  }
  if (last < text.length) out.push(<Fragment key={key++}>{text.slice(last)}</Fragment>);
  return <>{out}</>;
}
