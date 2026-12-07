import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ChevronRight, FileWarning } from "lucide-react";
import { PROSE_LINK } from "@/components/blog/rich-text";
import { PreviewBar } from "@/components/cms/preview-bar";
import { LEGAL_LINKS, type LegalBlock } from "@/lib/legal";
import type { LegalPageView } from "@/lib/cms/public";

// [[placeholder]] | [text](href) | **bold**
const TOKEN = /\[\[([^\]]+)\]\]|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push(<Fragment key={key++}>{text.slice(last, i)}</Fragment>);
    if (m[1]) {
      out.push(
        <mark
          key={key++}
          data-placeholder
          className="rounded-[4px] bg-amber-100 px-1 py-0.5 font-semibold text-amber-900 [box-decoration-break:clone]"
        >
          [{m[1]}]
        </mark>,
      );
    } else if (m[2] && m[3]) {
      const href = m[3];
      out.push(
        href.startsWith("/") ? (
          <Link key={key++} href={href} className={PROSE_LINK}>
            {m[2]}
          </Link>
        ) : href.startsWith("mailto:") ? (
          <a key={key++} href={href} className={`${PROSE_LINK} break-all`}>
            {m[2]}
          </a>
        ) : (
          <a key={key++} href={href} target="_blank" rel="noopener noreferrer" className={PROSE_LINK}>
            {m[2]}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ),
      );
    } else if (m[4]) {
      out.push(
        <strong key={key++} className="font-semibold text-navy">
          {m[4]}
        </strong>,
      );
    }
    last = i + m[0].length;
  }
  if (last < text.length) out.push(<Fragment key={key++}>{text.slice(last)}</Fragment>);
  return <>{out}</>;
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p>
          <Inline text={block.text} />
        </p>
      );
    case "ul":
      return (
        <ul className="list-disc space-y-2 pl-5 marker:text-flame">
          {block.items.map((item) => (
            <li key={item} className="pl-1">
              <Inline text={item} />
            </li>
          ))}
        </ul>
      );
    case "note":
      return (
        <p className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3 text-[14px]">
          <Inline text={block.text} />
        </p>
      );
  }
}

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

// Shared layout for the three legal pages: breadcrumb, title, dates, an on-page contents list
// (sticky beside the text on large screens) and readable prose. Pure server component.
export function LegalPage({ doc, preview = false }: { doc: LegalPageView; preview?: boolean }) {
  return (
    <>
    {preview && <PreviewBar path={doc.path} />}
    <article className="bg-white pb-20 pt-28 sm:pt-32 lg:pb-28 lg:pt-36">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="flex items-center gap-1.5 text-[11.5px] font-medium text-steel/70">
            <li>
              <Link href="/" className="transition-colors hover:text-navy">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-steel/40" />
            </li>
            <li aria-current="page" className="text-navy">
              {doc.title}
            </li>
          </ol>
        </nav>

        <header className="max-w-3xl">
          <p className="section-label">Legal</p>
          <h1 className="mt-5 text-[clamp(2.2rem,5.4vw,4rem)] font-bold leading-[1.04] tracking-[-0.04em] text-navy">
            {doc.title}
          </h1>
          <p className="mt-6 text-[16.5px] leading-relaxed text-steel">{doc.summary}</p>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-steel">
            <div className="flex gap-1.5">
              <dt className="font-semibold text-navy">Effective date:</dt>
              <dd>
                <Inline text={doc.effectiveDate} />
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="font-semibold text-navy">Last updated:</dt>
              <dd>
                <time dateTime={doc.lastUpdated}>{formatDate(doc.lastUpdated)}</time>
              </dd>
            </div>
          </dl>

          {doc.pendingReview && (
            <div
              role="note"
              className="mt-8 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-[13.5px] leading-relaxed text-amber-950"
            >
              <FileWarning size={18} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
              <p>
                <strong className="font-semibold">Draft — pending review.</strong> This page is a
                draft template and has not yet been reviewed by a lawyer. Highlighted items in
                brackets still need to be confirmed by NovaroX or a legal adviser.
              </p>
            </div>
          )}
        </header>

        <div className="mt-14 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          <aside className="lg:col-span-4 xl:col-span-3">
            <nav
              aria-label="On this page"
              className="rounded-2xl border border-navy/10 bg-mist p-5 lg:sticky lg:top-28"
            >
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-steel/80">
                On this page
              </p>
              <ol className="mt-4 space-y-2 text-[13.5px]">
                {doc.sections.map((s, i) => (
                  <li key={s.id} className="flex gap-2">
                    <span className="w-5 shrink-0 tabular-nums text-steel/50">{i + 1}.</span>
                    <a href={`#${s.id}`} className="text-steel transition-colors hover:text-navy">
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
              <p className="mt-6 border-t border-navy/10 pt-4 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-steel/80">
                Related
              </p>
              <ul className="mt-3 space-y-2 text-[13.5px]">
                {LEGAL_LINKS.filter((l) => l.href !== doc.path).map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-steel transition-colors hover:text-navy">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="min-w-0 lg:col-span-8 xl:col-span-8 xl:col-start-5">
            {doc.sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28 border-t border-navy/10 py-9 first:border-t-0 first:pt-0">
                <h2 className="text-[clamp(1.25rem,2.2vw,1.55rem)] font-bold tracking-[-0.02em] text-navy">
                  <span className="mr-2 text-flame">{i + 1}.</span>
                  {s.heading}
                </h2>
                <div className="mt-4 max-w-[70ch] space-y-4 text-[15.5px] leading-[1.75] text-steel">
                  {s.blocks.map((b, j) => (
                    <Block key={j} block={b} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </article>
    </>
  );
}
