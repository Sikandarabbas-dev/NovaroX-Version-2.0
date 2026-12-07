import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

// Sections the owner can add to any page from the CMS (src/lib/cms/sections/generic.ts). They
// use the site's own building blocks (.wrap, .section-label, .btn-*, the heading scale and
// colours), so added sections sit naturally next to the designed ones. Text is plain or the
// inline markup **bold** / [text](link); never HTML.

type Btn = { label: string; href: string };
type Img = { src: string; alt: string };
type Bg = "white" | "mist" | "navy";
type Heading = { eyebrow: string; heading: string; headingAccent: string };

const BG: Record<Bg, string> = {
  white: "bg-white text-navy",
  mist: "bg-mist text-navy",
  navy: "bg-navy text-white",
};
const dark = (bg: string) => bg === "navy";

const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

/** Inline markup: [text](href) and **bold**. */
export function Inline({ text, onDark = false, linkClassName }: { text: string; onDark?: boolean; linkClassName?: string }) {
  const link = linkClassName ?? (onDark
    ? "font-medium text-white underline decoration-flame decoration-2 underline-offset-4 hover:text-peach"
    : "font-medium text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame");
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push(<Fragment key={key++}>{text.slice(last, i)}</Fragment>);
    if (m[1] && m[2]) {
      out.push(
        m[2].startsWith("/") || m[2].startsWith("#") ? (
          <Link key={key++} href={m[2]} className={link}>
            {m[1]}
          </Link>
        ) : (
          <a key={key++} href={m[2]} target="_blank" rel="noopener noreferrer" className={link}>
            {m[1]}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ),
      );
    } else if (m[3]) {
      out.push(
        <strong key={key++} className={`font-semibold ${onDark ? "text-white" : "text-navy"}`}>
          {m[3]}
        </strong>,
      );
    }
    last = i + m[0].length;
  }
  if (last < text.length) out.push(<Fragment key={key++}>{text.slice(last)}</Fragment>);
  return <>{out}</>;
}

function ButtonLink({ btn, variant }: { btn: Btn; variant: "primary" | "ghost-dark" | "ghost-light" }) {
  if (!btn?.label || !btn.href) return null;
  const cls = variant === "primary" ? "btn-primary" : variant === "ghost-dark" ? "btn-ghost-dark" : "btn-ghost-light";
  const external = /^https?:\/\//.test(btn.href);
  const content = (
    <>
      {btn.label}
      <ArrowUpRight size={16} aria-hidden="true" />
    </>
  );
  return external ? (
    <a href={btn.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {content}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <Link href={btn.href} className={cls}>
      {content}
    </Link>
  );
}

function Head({ h, onDark, center = false, as = "h2" }: { h: Heading; onDark: boolean; center?: boolean; as?: "h1" | "h2" }) {
  const Tag = as;
  return (
    <>
      {h.eyebrow ? <p className={`section-label ${onDark ? "!text-white/55" : ""} ${center ? "justify-center" : ""}`}>{h.eyebrow}</p> : null}
      <Tag
        className={`${h.eyebrow ? "mt-5" : ""} text-[clamp(1.9rem,3.2vw,2.85rem)] font-bold leading-[1.06] tracking-[-0.035em] ${onDark ? "text-white" : "text-navy"}`}
      >
        {h.heading}
        {h.headingAccent ? (
          <>
            {" "}
            <span className="text-flame">{h.headingAccent}</span>
          </>
        ) : null}
      </Tag>
    </>
  );
}

const Paragraphs = ({ items, onDark }: { items: string[]; onDark: boolean }) =>
  items.length ? (
    <div className={`mt-6 space-y-4 text-[15.5px] leading-[1.75] ${onDark ? "text-white/70" : "text-steel"}`}>
      {items.map((p, i) => (
        <p key={i}>
          <Inline text={p} onDark={onDark} />
        </p>
      ))}
    </div>
  ) : null;

export function TextSection(p: Heading & { paragraphs: string[]; button: Btn; align: "left" | "center"; background: Bg }) {
  const onDark = dark(p.background);
  const center = p.align === "center";
  return (
    <section className={`${BG[p.background] ?? BG.white} py-20 lg:py-28`}>
      <div className="wrap">
        <Reveal className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
          <Head h={p} onDark={onDark} center={center} />
          <Paragraphs items={p.paragraphs} onDark={onDark} />
          {p.button?.label ? (
            <div className={`mt-9 flex ${center ? "justify-center" : ""}`}>
              <ButtonLink btn={p.button} variant="primary" />
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}

export function MediaSection(p: Heading & { paragraphs: string[]; image: Img; imageSide: "left" | "right"; button: Btn; background: Bg }) {
  const onDark = dark(p.background);
  return (
    <section className={`${BG[p.background] ?? BG.white} py-20 lg:py-28`}>
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className={`lg:col-span-6 ${p.imageSide === "left" ? "lg:order-2" : ""}`}>
          <Head h={p} onDark={onDark} />
          <Paragraphs items={p.paragraphs} onDark={onDark} />
          {p.button?.label ? (
            <div className="mt-9">
              <ButtonLink btn={p.button} variant="primary" />
            </div>
          ) : null}
        </Reveal>
        <Reveal delay={0.1} className={`lg:col-span-6 ${p.imageSide === "left" ? "lg:order-1" : ""}`}>
          {p.image?.src ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-navy/10 bg-ink shadow-[0_36px_90px_-50px_rgba(16,27,53,0.55)]">
              <Image src={p.image.src} alt={p.image.alt} fill sizes="(max-width: 1024px) 100vw, 48vw" className="object-cover" />
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}

const COLS: Record<string, string> = { "2": "lg:grid-cols-2", "3": "lg:grid-cols-3", "4": "lg:grid-cols-4" };

export function CardsSection(
  p: Heading & {
    intro: string;
    columns: string;
    background: Bg;
    cards: { image: Img; title: string; text: string; linkLabel: string; href: string }[];
  },
) {
  const onDark = dark(p.background);
  return (
    <section className={`${BG[p.background] ?? BG.mist} py-20 lg:py-28`}>
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <Reveal className="lg:col-span-7">
            <Head h={p} onDark={onDark} />
          </Reveal>
          {p.intro ? (
            <Reveal delay={0.08} className="lg:col-span-5">
              <p className={`max-w-md text-[15px] leading-relaxed lg:ml-auto ${onDark ? "text-white/60" : "text-steel"}`}>{p.intro}</p>
            </Reveal>
          ) : null}
        </div>
        <ul className={`mt-12 grid gap-5 sm:grid-cols-2 ${COLS[p.columns] ?? COLS["3"]}`}>
          {p.cards.map((c, i) => (
            <li
              key={i}
              className={`flex flex-col overflow-hidden rounded-2xl border ${onDark ? "border-white/10 bg-white/[0.04]" : "border-navy/10 bg-white"}`}
            >
              {c.image?.src ? (
                <div className="relative aspect-[16/10]">
                  <Image src={c.image.src} alt={c.image.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                </div>
              ) : null}
              <div className="flex flex-1 flex-col p-6">
                <h3 className={`text-[18px] font-bold leading-snug tracking-[-0.015em] ${onDark ? "text-white" : "text-navy"}`}>{c.title}</h3>
                {c.text ? (
                  <p className={`mt-3 text-[14.5px] leading-relaxed ${onDark ? "text-white/65" : "text-steel"}`}>
                    <Inline text={c.text} onDark={onDark} />
                  </p>
                ) : null}
                {c.linkLabel && c.href ? (
                  <Link
                    href={c.href}
                    className={`mt-auto inline-flex items-center gap-1.5 pt-5 text-[13px] font-semibold ${onDark ? "text-white hover:text-peach" : "text-navy hover:text-flame"}`}
                  >
                    {c.linkLabel}
                    <ArrowUpRight size={14} className="text-flame" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FaqSection(p: Heading & { items: { question: string; answer: string }[]; background: Bg; name: string }) {
  const onDark = dark(p.background);
  return (
    <section className={`${BG[p.background] ?? BG.white} py-20 lg:py-28`}>
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Head h={p} onDark={onDark} />
        </div>
        <div className={`border-t lg:col-span-8 ${onDark ? "border-white/10" : "border-navy/10"}`}>
          {p.items.map((faq, i) => (
            <details key={i} name={p.name} open={i === 0} className={`group border-b ${onDark ? "border-white/10" : "border-navy/10"}`}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-left [&::-webkit-details-marker]:hidden">
                <h3 className={`text-[17px] font-bold leading-snug transition-colors group-hover:text-flame sm:text-[18px] ${onDark ? "text-white" : "text-navy"}`}>
                  {faq.question}
                </h3>
                <Plus
                  size={20}
                  aria-hidden="true"
                  className={`mt-0.5 shrink-0 transition-transform duration-300 group-open:rotate-45 group-open:text-flame ${onDark ? "text-white/40" : "text-navy/40"}`}
                />
              </summary>
              <p className={`max-w-2xl pb-6 text-[15px] leading-relaxed ${onDark ? "text-white/65" : "text-steel"}`}>
                <Inline text={faq.answer} onDark={onDark} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaSection(p: Heading & { text: string; primary: Btn; secondary: Btn; backgroundImage: Img }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      {p.backgroundImage?.src ? (
        <>
          <Image src={p.backgroundImage.src} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-30" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/90 to-navy/60" />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_80%_at_100%_100%,rgba(255,94,26,0.16),transparent_65%)]"
        />
      )}
      <div className="wrap grid gap-10 py-20 lg:grid-cols-12 lg:items-end lg:gap-10 lg:py-28">
        <div className="lg:col-span-7">
          {p.eyebrow ? <p className="section-label !text-white/55">{p.eyebrow}</p> : null}
          <h2 className={`${p.eyebrow ? "mt-5" : ""} text-[clamp(2.1rem,4.2vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.04em]`}>
            {p.heading}
            {p.headingAccent ? (
              <>
                {" "}
                <span className="text-flame">{p.headingAccent}</span>
              </>
            ) : null}
          </h2>
          {p.text ? <p className="mt-6 max-w-lg text-[16px] leading-[1.75] text-white/65">{p.text}</p> : null}
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:col-span-5 lg:justify-end">
          <ButtonLink btn={p.primary} variant="primary" />
          <ButtonLink btn={p.secondary} variant="ghost-dark" />
        </div>
      </div>
    </section>
  );
}

/** The heading band at the top of a custom page. */
export function CustomPageHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <section className="relative overflow-hidden bg-navy pb-16 pt-36 text-white lg:pb-20 lg:pt-44">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_90%_at_85%_0%,rgba(255,94,26,0.14),transparent_65%)]"
      />
      <div className="wrap relative">
        <h1 className="max-w-4xl text-[clamp(2.4rem,5vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.045em]">{title}</h1>
        {intro ? <p className="mt-6 max-w-2xl text-[17px] leading-[1.7] text-white/65">{intro}</p> : null}
      </div>
    </section>
  );
}
