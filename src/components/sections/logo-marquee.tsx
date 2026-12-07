import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CLIENT_LOGOS, type ClientLogo } from "@/lib/content";
import { copyOf } from "@/lib/copy";
import { HOME_COPY } from "@/lib/copy/home";

// Client logos supplied by NovaroX (see CLIENT_LOGOS), shown in their original colours: no CSS
// filters, tints or blend modes. Each sits on a white tile because several marks are black.
//
// Two rows scroll in opposite directions. Each track holds its row twice and moves by exactly
// one copy (-50%), so the loop has no jump. Tile widths are chosen so one copy is always wider
// than the visible area (.wrap), which means a logo never appears twice on screen at once.
const ROWS: { logos: ClientLogo[]; dir: "left" | "right" }[] = [
  { logos: CLIENT_LOGOS.slice(0, 6), dir: "left" },
  { logos: CLIENT_LOGOS.slice(6), dir: "right" },
];

function LogoTile({ client, hidden }: { client: ClientLogo; hidden?: boolean }) {
  return (
    <li
      aria-hidden={hidden || undefined}
      className="flex h-14 w-[128px] shrink-0 items-center justify-center rounded-xl bg-white px-4 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.7)] ring-1 ring-white/10 sm:h-[68px] sm:w-[168px] sm:px-5 lg:w-[196px]"
    >
      <Image
        src={client.logo}
        alt={hidden ? "" : client.name}
        width={420}
        height={140}
        sizes="160px"
        quality={80}
        className="h-7 w-auto max-w-full object-contain sm:h-[34px]"
      />
    </li>
  );
}

type Copy = { eyebrow: string; heading: string; linkLabel: string };

export function LogoMarquee({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(HOME_COPY["home.logos"], section);
  return (
    <section
      aria-labelledby="clients-heading"
      className="relative overflow-hidden border-y border-white/10 bg-ink py-14 text-white sm:py-16"
    >
      <div className="wrap">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-flame" />
              {c.eyebrow}
            </p>
            <h2
              id="clients-heading"
              className="mt-3 text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-tight tracking-[-0.03em]"
            >
              {c.heading}
            </h2>
          </div>
          <Link
            href="/industries"
            className="group inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-white/70 transition-colors hover:text-white"
          >
            {c.linkLabel}
            <ArrowRight size={14} className="text-flame transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="logo-marquee mt-9 flex flex-col gap-3 sm:gap-4">
          {ROWS.map(({ logos, dir }) => (
            <div key={dir} className="logo-marquee-row">
              <ul className="logo-marquee-track" data-dir={dir}>
                {logos.map((client) => (
                  <LogoTile key={client.name} client={client} />
                ))}
                {/* Second copy completes the loop; hidden from assistive tech. */}
                {logos.map((client) => (
                  <LogoTile key={`${client.name}-copy`} client={client} hidden />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
