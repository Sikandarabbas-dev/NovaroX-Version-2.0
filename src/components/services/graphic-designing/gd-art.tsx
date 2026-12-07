import Image from "next/image";
import type { DesignService } from "@/lib/graphic-design";

// Service previews. Each one shows a different kind of design work with its own subject and
// palette, so no single placeholder brand repeats across the page. Photographs are real,
// licence-verified images (see docs/image-credits.md); drawn samples are illustrations, not
// client projects.

const box = "relative h-full w-full overflow-hidden rounded-2xl";

function Chip({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={`absolute bottom-3 left-3 z-10 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        dark ? "bg-white/12 text-white" : "bg-white/90 text-navy shadow-sm"
      }`}
    >
      {children}
    </span>
  );
}

// Brand identity: a real photographed stationery system.
function IdentityPreview() {
  return (
    <div className={box}>
      <Image
        src="/images/graphic-design/identity-stationery-cards.webp"
        alt="Brand identity stationery: an orange logo card surrounded by matching business cards and letterheads"
        fill
        sizes="(max-width: 1024px) 92vw, 520px"
        className="object-cover"
      />
      <Chip>Stationery system</Chip>
    </div>
  );
}

// Logo design: a concept board of distinct directions, one shortlisted.
const MARKS = [
  // Monogram
  <svg key="m" viewBox="0 0 60 60" className="h-14 w-14" aria-hidden="true">
    <path d="M12 46V14l18 20 18-20v32" fill="none" stroke="#101b35" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
  </svg>,
  // Abstract leaf
  <svg key="l" viewBox="0 0 60 60" className="h-14 w-14" aria-hidden="true">
    <path d="M12 48C12 26 26 12 48 12c0 22-14 36-36 36Z" fill="#2f7d5b" />
    <path d="M14 46 38 22" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </svg>,
  // Stacked bars
  <svg key="b" viewBox="0 0 60 60" className="h-14 w-14" aria-hidden="true">
    <rect x="10" y="12" width="40" height="9" rx="4.5" fill="#5b6ee1" />
    <rect x="10" y="26" width="28" height="9" rx="4.5" fill="#5b6ee1" fillOpacity="0.7" />
    <rect x="10" y="40" width="16" height="9" rx="4.5" fill="#5b6ee1" fillOpacity="0.45" />
  </svg>,
  // Sun / circle split
  <svg key="s" viewBox="0 0 60 60" className="h-14 w-14" aria-hidden="true">
    <circle cx="30" cy="30" r="19" fill="#f2b33d" />
    <path d="M11 30h38" stroke="#fff" strokeWidth="4" />
    <path d="M15 39h30" stroke="#fff" strokeWidth="3" />
  </svg>,
  // Speech-bubble mark
  <svg key="c" viewBox="0 0 60 60" className="h-14 w-14" aria-hidden="true">
    <path d="M10 14h40v26H26l-10 9v-9h-6Z" fill="#c65d3b" />
    <circle cx="22" cy="27" r="2.6" fill="#fff" />
    <circle cx="30" cy="27" r="2.6" fill="#fff" />
    <circle cx="38" cy="27" r="2.6" fill="#fff" />
  </svg>,
];

function LogoPreview() {
  return (
    <div className={`${box} grid grid-cols-3 grid-rows-2 gap-2 bg-[#f1efe9] p-3`}>
      {MARKS.map((m, i) => (
        <div
          key={i}
          className={`relative grid place-items-center rounded-xl bg-white ${i === 1 ? "outline outline-2 outline-offset-2 outline-flame" : ""}`}
        >
          {m}
          <span className="absolute left-2 top-2 text-[8px] font-bold uppercase tracking-[0.14em] text-steel/70">
            {String.fromCharCode(65 + i)}
          </span>
          {i === 1 ? (
            <span className="absolute right-2 top-2 rounded bg-flame px-1 py-0.5 text-[7.5px] font-bold text-white">Shortlist</span>
          ) : null}
        </div>
      ))}
      <div className="flex flex-col justify-center gap-1.5 rounded-xl bg-navy p-3 text-white">
        <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-white/55">Tested at</span>
        {[32, 20, 14].map((s) => (
          <span key={s} className="flex items-center gap-2 text-[9px] font-semibold text-white/80">
            <span className="grid place-items-center rounded bg-white" style={{ width: s, height: s }}>
              <svg viewBox="0 0 60 60" style={{ width: s * 0.75, height: s * 0.75 }} aria-hidden="true">
                <path d="M12 48C12 26 26 12 48 12c0 22-14 36-36 36Z" fill="#2f7d5b" />
              </svg>
            </span>
            {s}px
          </span>
        ))}
      </div>
      <Chip>Logo concept board</Chip>
    </div>
  );
}

// Social media: a profile grid for a fitness studio sample, mixing post formats.
function SocialPreview() {
  const tiles = [
    { bg: "#0f3b3a", node: <p className="text-[12px] font-extrabold leading-tight text-[#d6f56a]">Mon 6am. You in?</p> },
    { bg: "#d6f56a", node: <p className="text-[22px] font-extrabold leading-none text-[#0f3b3a]">45<span className="text-[10px]"> min</span></p> },
    { bg: "#f4f1ea", node: <p className="text-[10px] font-bold leading-snug text-[#0f3b3a]">“Strong is a habit, not a mood.”</p> },
    { bg: "#ff7a59", node: <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-white">New class</p> },
    { bg: "#0f3b3a", node: <span className="h-8 w-8 rounded-full border-[5px] border-[#d6f56a] border-r-transparent" /> },
    { bg: "#f4f1ea", node: <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#ff7a59]">Tip 3 / 5</p> },
  ];
  return (
    <div className={`${box} flex items-center justify-center bg-[#e6ece9] p-4`}>
      <div className="w-[62%] max-w-[260px] rounded-[22px] border border-navy/10 bg-white p-2.5 shadow-[0_24px_40px_-28px_rgba(16,27,53,0.6)]">
        <div className="flex items-center gap-2 px-1 pb-2">
          <span className="h-6 w-6 rounded-full bg-[#0f3b3a] ring-2 ring-[#d6f56a]" />
          <span className="h-1.5 w-16 rounded-full bg-navy/15" />
          <span className="ml-auto text-[8px] font-semibold text-steel">Grid</span>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {tiles.map((t, i) => (
            <div key={i} className="flex aspect-square items-center justify-center p-1.5 text-center" style={{ background: t.bg }}>
              {t.node}
            </div>
          ))}
        </div>
      </div>
      <div className="absolute right-[7%] top-[14%] flex aspect-[9/16] w-[17%] flex-col justify-end rounded-xl bg-[#ff7a59] p-2 shadow-lg">
        <span className="rounded bg-white/90 px-1 py-0.5 text-center text-[7.5px] font-bold text-[#0f3b3a]">Story</span>
      </div>
      <Chip>Social media grid</Chip>
    </div>
  );
}

// Advertising: one campaign adapted to standard ad sizes.
function AdsPreview() {
  return (
    <div className={`${box} grid grid-cols-[1fr_auto] grid-rows-[auto_1fr] gap-3 bg-[#1b1530] p-4 pb-12`}>
      <div className="col-span-2 flex items-center justify-between rounded-lg bg-[#c6f432] px-4 py-2.5">
        <span className="text-[12px] font-extrabold text-[#1b1530]">Spring sale — up to 30% off</span>
        <span className="rounded-full bg-[#1b1530] px-2.5 py-1 text-[9px] font-bold text-white">Shop now</span>
      </div>
      <div className="relative flex flex-col justify-between overflow-hidden rounded-lg bg-[#7b5cff] p-3">
        <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/70">1080 × 1080</span>
        <p className="relative z-10 text-[20px] font-extrabold leading-[1.02] text-white">
          Spring
          <br />
          sale.
        </p>
        <span className="relative z-10 self-start rounded-full bg-[#c6f432] px-2.5 py-1 text-[9px] font-bold text-[#1b1530]">Up to 30% off</span>
        <span aria-hidden="true" className="absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-[#c6f432]/80" />
      </div>
      <div className="flex w-[78px] flex-col items-center justify-between rounded-lg bg-white p-2 text-center">
        <span className="text-[7px] font-bold uppercase tracking-[0.14em] text-steel">160 × 600</span>
        <p className="text-[13px] font-extrabold leading-tight text-[#1b1530]">
          Spring
          <br />
          sale
        </p>
        <span className="h-10 w-10 rounded-full bg-[#7b5cff]" />
        <span className="rounded-full bg-[#1b1530] px-2 py-0.5 text-[8px] font-bold text-white">Shop</span>
      </div>
      <Chip dark>Campaign ad set</Chip>
    </div>
  );
}

// Print design: a real photographed print-production desk.
function PrintPreview() {
  return (
    <div className={box}>
      <Image
        src="/images/graphic-design/colour-samples-stationery-desk.webp"
        alt="Designer's desk with printed colour samples, swatch cards and pencils"
        fill
        sizes="(max-width: 1024px) 92vw, 520px"
        className="object-cover"
      />
      <Chip>Print &amp; colour proofing</Chip>
    </div>
  );
}

// Marketing collateral: a real printed brochure spread.
function CollateralPreview() {
  return (
    <div className={box}>
      <Image
        src="/images/graphic-design/open-brochure-spread.webp"
        alt="Open printed brochure showing an editorial layout with photography and text columns"
        fill
        sizes="(max-width: 1024px) 92vw, 520px"
        className="object-cover"
      />
      <Chip>Brochure &amp; editorial</Chip>
    </div>
  );
}

// Digital design: a website and app UI, wireframe beside the finished screen.
function DigitalPreview() {
  return (
    <div className={`${box} flex items-center gap-3 bg-navy p-4`}>
      <div className="flex h-[86%] flex-1 flex-col overflow-hidden rounded-lg bg-white">
        <div className="flex items-center gap-1 border-b border-navy/10 px-2.5 py-1.5">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
          ))}
          <span className="ml-2 h-1.5 w-20 rounded-full bg-navy/10" />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-3">
          <div className="flex items-center justify-between">
            <span className="h-2 w-10 rounded-full bg-navy" />
            <span className="flex gap-1.5">
              {[0, 1, 2].map((n) => (
                <span key={n} className="h-1.5 w-6 rounded-full bg-navy/15" />
              ))}
            </span>
          </div>
          <div className="grid flex-1 grid-cols-[1.2fr_1fr] gap-2 py-2">
            <div className="flex flex-col justify-center gap-1.5">
              <span className="h-2.5 w-[90%] rounded-full bg-navy" />
              <span className="h-2.5 w-[70%] rounded-full bg-navy" />
              <span className="h-1.5 w-[80%] rounded-full bg-navy/15" />
              <span className="mt-1 h-4 w-14 rounded-full bg-flame" />
            </div>
            <div className="m-auto aspect-square w-[80%] rounded-full bg-gradient-to-br from-[#ffd9c7] to-[#ff8a57]" />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 1, 2].map((n) => (
              <span key={n} className="h-6 rounded-md bg-mist" />
            ))}
          </div>
        </div>
      </div>
      <div className="flex h-[78%] w-[26%] flex-col gap-1.5 rounded-[14px] border-2 border-dashed border-white/35 p-2">
        <span className="text-[7px] font-bold uppercase tracking-[0.14em] text-white/55">Wireframe</span>
        <span className="h-10 rounded border border-white/30" />
        <span className="h-1.5 w-[80%] rounded-full bg-white/30" />
        <span className="h-1.5 w-[60%] rounded-full bg-white/30" />
        <span className="mt-auto h-4 rounded-full border border-white/40" />
      </div>
      <Chip dark>Website &amp; app UI</Chip>
    </div>
  );
}

export const PREVIEWS: Record<DesignService["id"], () => React.JSX.Element> = {
  identity: IdentityPreview,
  logo: LogoPreview,
  social: SocialPreview,
  ads: AdsPreview,
  print: PrintPreview,
  collateral: CollateralPreview,
  digital: DigitalPreview,
};
