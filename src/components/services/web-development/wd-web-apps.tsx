import { ArrowUpRight, Database, Layers, MonitorSmartphone } from "lucide-react";
import { WEB_APP_LAYERS } from "@/lib/web-development";
import { Reveal } from "@/components/ui/reveal";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { WD_COPY } from "@/lib/copy/web-development";
import { overlay } from "@/lib/copy/plain";
import { copyOf } from "@/lib/copy";

type Copy = {
  label: string;
  heading: string;
  text: string;
  points: string[];
  ctaLabel: string;
  layers: { layer: string; role: string; details: string[] }[];
  caption: string;
};

const LAYER_ICONS = { ui: MonitorSmartphone, logic: Layers, data: Database } as const;

function Connector({ up, down }: { up: string; down: string }) {
  return (
    <div className="relative mx-auto flex h-16 w-full max-w-[420px] items-center justify-center">
      <div className="relative h-full w-px bg-gradient-to-b from-white/10 via-white/25 to-white/10">
        <span className="wd-flow-down absolute -left-[3px] top-0 h-[7px] w-[7px] rounded-full bg-flame shadow-[0_0_12px_2px_rgba(255,94,26,0.6)]" />
        <span className="wd-flow-down absolute -left-[2px] top-0 h-[5px] w-[5px] rounded-full bg-flame/70 [animation-delay:-1.1s]" />
      </div>
      <div className="relative ml-10 h-full w-px bg-gradient-to-b from-white/10 via-white/20 to-white/10">
        <span className="wd-flow-up absolute -left-[2.5px] bottom-0 h-[6px] w-[6px] rounded-full bg-[#9dc0ff] shadow-[0_0_10px_2px_rgba(157,192,255,0.5)]" />
      </div>
      <span className="absolute left-[calc(50%-94px)] font-mono text-[9.5px] text-white/35">{down} ↓</span>
      <span className="absolute left-[calc(50%+42px)] font-mono text-[9.5px] text-white/35">↑ {up}</span>
    </div>
  );
}

export function WdWebApps({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(WD_COPY["wd.apps"], section);
  const layers = overlay(WEB_APP_LAYERS, c.layers);
  return (
    <section
      id="web-applications"
      className="relative isolate overflow-hidden bg-navy py-24 text-white lg:py-32"
    >
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_70%_70%_at_70%_50%,black,transparent)]" />

      <div className="wrap relative grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="section-label !text-white/50">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2.1rem,3.8vw,3.4rem)] font-normal leading-[1.03] tracking-[-0.015em]">
              <Accented text={c.heading} className="text-peach" />
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-white/65">{c.text}</p>
          </Reveal>

          <ul className="mt-9 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {c.points.map((point, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[14px] text-white/80">
                <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-flame" />
                {point}
              </li>
            ))}
          </ul>

          <InquiryCta className="mt-10 inline-flex items-center gap-1.5 text-[13px] font-semibold text-white underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame">
            {c.ctaLabel}
            <ArrowUpRight size={14} />
          </InquiryCta>
        </div>

        <div className="lg:col-span-7">
          <figure className="relative rounded-3xl border border-white/10 bg-[#0a1430]/80 p-5 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
              <span>Application architecture</span>
              <span className="inline-flex items-center gap-1.5 text-flame">
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-flame" aria-hidden="true" />
                data in motion
              </span>
            </div>

            <div className="mt-6 flex justify-center">
              <span className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-[10.5px] text-white/60">
                Users · any browser, any device
              </span>
            </div>
            <Connector down="request" up="view" />

            {layers.map((layer, i) => {
              const Icon = LAYER_ICONS[layer.id as keyof typeof LAYER_ICONS] ?? Layers;
              return (
                <div key={layer.id}>
                  <Reveal delay={i * 0.1} y={16}>
                    <div className="group mx-auto max-w-[520px] rounded-2xl border border-white/12 bg-white/[0.04] p-4 transition-colors duration-300 hover:border-flame/50 hover:bg-white/[0.07] sm:p-5">
                      <div className="flex items-center gap-3.5">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-navy text-flame">
                          <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-[16px] font-semibold text-white">{layer.layer}</h3>
                          <p className="font-mono text-[10.5px] text-white/45">{layer.role}</p>
                        </div>
                        <span className="ml-auto font-mono text-[10px] text-white/25">L{i + 1}</span>
                      </div>
                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {layer.details.map((d, di) => (
                          <li key={di} className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-white/65">
                            {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                  {i < layers.length - 1 ? (
                    <Connector down={i === 0 ? "action" : "query"} up={i === 0 ? "state" : "result"} />
                  ) : null}
                </div>
              );
            })}

            <Connector down="sync" up="data" />
            <div className="flex flex-wrap justify-center gap-2">
              {["CRM", "Analytics", "CMS", "Email", "External APIs"].map((s) => (
                <span key={s} className="rounded-md border border-dashed border-white/20 px-2.5 py-1 font-mono text-[10px] text-white/55">
                  {s}
                </span>
              ))}
            </div>

            <figcaption className="mt-6 text-center text-[11.5px] text-white/40">{c.caption}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
