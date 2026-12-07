import { ArrowUpRight } from "lucide-react";
import { DM_SERVICES, type DmServiceCard } from "@/lib/digital-marketing";
import { SectionHead } from "@/components/ui/section-head";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { DM_COPY } from "@/lib/copy/digital-marketing";
import { overlay } from "@/lib/copy/plain";

function ServiceMotif({ slug }: { slug: DmServiceCard["slug"] }) {
  const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 text-navy" aria-hidden="true">
      {slug === "performance-marketing" ? (
        <>
          <path {...stroke} d="M6 29l9-9 6 5 12-13" />
          <path {...stroke} stroke="#FF5E1A" d="M27 12h6v6" />
          <circle cx="15" cy="20" r="2" fill="#FF5E1A" />
        </>
      ) : null}
      {slug === "meta-ads" ? (
        <>
          <circle {...stroke} cx="15" cy="20" r="8" />
          <circle {...stroke} stroke="#FF5E1A" cx="25" cy="20" r="8" />
        </>
      ) : null}
      {slug === "google-ads" ? (
        <>
          <circle {...stroke} cx="18" cy="18" r="9" />
          <path {...stroke} stroke="#FF5E1A" d="M24.5 24.5L33 33" />
          <path {...stroke} d="M14 18h8" />
        </>
      ) : null}
      {slug === "tiktok-ads" ? (
        <>
          <rect {...stroke} x="11" y="6" width="18" height="28" rx="4" />
          <polygon points="18,16 25,20 18,24" fill="#FF5E1A" />
        </>
      ) : null}
      {slug === "seo" ? (
        <>
          <path {...stroke} d="M8 31h24" />
          <path {...stroke} d="M12 31V21m8 10V15m8 16V9" />
          <circle cx="28" cy="9" r="2.5" fill="#FF5E1A" />
        </>
      ) : null}
      {slug === "social-media-marketing" ? (
        <>
          <rect {...stroke} x="7" y="9" width="18" height="14" rx="3" />
          <path {...stroke} stroke="#FF5E1A" d="M16 23v6l5-4h10a3 3 0 0 0 3-3V13a3 3 0 0 0-3-3h-3" />
        </>
      ) : null}
    </svg>
  );
}

type Copy = {
  label: string;
  heading: string;
  text: string;
  linkPrefix: string;
  services: { title: string; subtitle: string; description: string; tags: string[] }[];
};

export function DmServicesGrid({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(DM_COPY["dm.services"], section);
  const services = overlay(DM_SERVICES, c.services);
  return (
    <section id="services-overview" className="border-y border-navy/10 bg-ice py-24 lg:py-32">
      <div className="wrap">
        <SectionHead
          label={c.label}
          title={<Accented text={c.heading} className="text-peach" />}
          copy={<p>{c.text}</p>}
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-5">
          {services.map((service, idx) => (
            <Reveal key={service.slug} delay={idx * 0.04}>
              <a
                href={service.href}
                data-future-route={service.futureRoute}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-flame/40 hover:shadow-[0_28px_65px_-40px_rgba(16,27,53,0.45)] sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-flame transition-transform duration-500 group-hover:scale-x-100"
                />

                <div className="flex items-start justify-between gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-xl border border-navy/10 bg-mist transition-colors duration-300 group-hover:border-flame/30 group-hover:bg-ice">
                    <ServiceMotif slug={service.slug} />
                  </span>
                  <span className="font-display text-[11px] font-bold tracking-[0.2em] text-steel/60 transition-colors group-hover:text-flame">
                    {service.index}
                  </span>
                </div>

                <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-flame">
                  {service.subtitle}
                </p>
                <h3 className="mt-1.5 font-display text-[20px] font-bold tracking-[-0.015em] text-navy">
                  {service.title}
                </h3>
                <p className="mt-3 text-[13.5px] leading-relaxed text-steel">
                  {service.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {service.tags.map((tag, ti) => (
                    <span
                      key={ti}
                      className="rounded-full border border-navy/10 bg-mist px-2.5 py-1 text-[10px] font-medium text-navy/75"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[12.5px] font-semibold text-navy transition-colors group-hover:text-flame">
                  {`${c.linkPrefix} `}
                  {service.title}
                  <ArrowUpRight
                    size={14}
                    className="text-flame transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
