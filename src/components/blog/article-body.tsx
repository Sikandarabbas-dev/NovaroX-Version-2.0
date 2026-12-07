import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Info, Lightbulb } from "lucide-react";
import type { Block, BlogImage } from "@/lib/blog";
import { headingId } from "@/lib/blog";
import { RichText } from "./rich-text";

type Cta = { title: string; text: string; cta: string; href: string } | null;

export function ImageCredit({ image }: { image: BlogImage }) {
  return (
    <>
      Photo:{" "}
      <a href={image.credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-steel/30 underline-offset-2 hover:text-navy">
        {image.credit.creator}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>{" "}
      on Unsplash
    </>
  );
}

const CALLOUT = {
  note: { icon: Info, box: "border-[#2563EB]/20 bg-[#2563EB]/[0.05]", ic: "text-[#2563EB]" },
  tip: { icon: Lightbulb, box: "border-emerald-600/20 bg-emerald-600/[0.05]", ic: "text-emerald-700" },
  warning: { icon: AlertTriangle, box: "border-flame/25 bg-flame/[0.06]", ic: "text-[#c2410c]" },
} as const;

export function ArticleBody({ blocks, cta }: { blocks: Block[]; cta: Cta }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h2 key={i} id={headingId(b)} className="mt-14 scroll-mt-28 text-[clamp(1.5rem,2.4vw,1.9rem)] font-bold leading-tight tracking-[-0.025em] text-navy first:mt-0">
                <RichText text={b.text} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} id={headingId(b)} className="mt-9 scroll-mt-28 text-[19px] font-bold leading-snug tracking-[-0.01em] text-navy">
                <RichText text={b.text} />
              </h3>
            );
          case "p":
            return (
              <p key={i} className="mt-5">
                <RichText text={b.text} />
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="mt-5 space-y-2.5 pl-5 marker:text-flame [list-style:disc]">
                {b.items.map((it, j) => (
                  <li key={j} className="pl-1.5">
                    <RichText text={it} />
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="mt-5 space-y-2.5 pl-5 marker:font-bold marker:text-navy [list-style:decimal]">
                {b.items.map((it, j) => (
                  <li key={j} className="pl-1.5">
                    <RichText text={it} />
                  </li>
                ))}
              </ol>
            );
          case "table":
            return (
              <div key={i} className="mt-8 overflow-x-auto rounded-2xl border border-navy/10" tabIndex={0} role="region" aria-label={b.caption}>
                <table className="w-full min-w-[560px] border-collapse text-left text-[14.5px]">
                  <caption className="sr-only">{b.caption}</caption>
                  <thead className="bg-mist">
                    <tr>
                      {b.head.map((h, j) => (
                        <th key={j} scope="col" className="px-4 py-3 text-[12px] font-bold uppercase tracking-[0.08em] text-navy">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j} className="border-t border-navy/10 align-top">
                        {r.map((c, k) =>
                          k === 0 ? (
                            <th key={k} scope="row" className="px-4 py-3 font-semibold text-navy">
                              <RichText text={c} />
                            </th>
                          ) : (
                            <td key={k} className="px-4 py-3 text-steel">
                              <RichText text={c} />
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "image":
            return (
              <figure key={i} className="mt-10">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-mist">
                  <Image src={b.image.src} alt={b.image.alt} fill sizes="(max-width: 768px) 92vw, 720px" className="object-cover" />
                </div>
                <figcaption className="mt-3 text-[13px] leading-relaxed text-steel">
                  {b.caption ? <span className="text-navy/80">{b.caption} </span> : null}
                  <span className="text-steel/75">
                    <ImageCredit image={b.image} />
                  </span>
                </figcaption>
              </figure>
            );
          case "callout": {
            const s = CALLOUT[b.tone];
            const Icon = s.icon;
            return (
              <aside key={i} aria-label={b.title} className={`mt-8 flex gap-4 rounded-2xl border p-5 ${s.box}`}>
                <Icon size={20} aria-hidden="true" className={`mt-0.5 shrink-0 ${s.ic}`} />
                <div>
                  <p className="font-bold text-navy">{b.title}</p>
                  <p className="mt-1.5 text-[15.5px]">
                    <RichText text={b.text} />
                  </p>
                </div>
              </aside>
            );
          }
          case "cta":
            return cta ? (
              <aside key={i} aria-label="Related NovaroX service" className="mt-10 rounded-2xl border border-navy/10 bg-ice px-6 py-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
                <div>
                  <p className="font-bold text-navy">{cta.title}</p>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-steel">{cta.text}</p>
                </div>
                <Link
                  href={cta.href}
                  className="mt-4 inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold text-[#2563EB] underline decoration-[#2563EB]/45 underline-offset-[3px] hover:text-[#1D4ED8] sm:mt-0"
                >
                  {cta.cta}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </aside>
            ) : null;
        }
      })}
    </>
  );
}
