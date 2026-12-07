import { BarChart3, Boxes, ClipboardList, CreditCard, Mail, ShoppingBag, Truck, Users } from "lucide-react";
import { EC_INTEGRATIONS } from "@/lib/ecommerce-development";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";
import { copyOf } from "@/lib/copy";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  integrations: { label: string; copy: string }[];
  hubTitle: string;
  hubText: string;
};

const ICONS: Record<string, typeof Truck> = {
  payments: CreditCard,
  shipping: Truck,
  inventory: Boxes,
  crm: Users,
  email: Mail,
  analytics: BarChart3,
  orders: ClipboardList,
};

// Node positions on a 600×440 canvas around the store at its centre.
const POS: [number, number][] = [
  [300, 52], [512, 118], [548, 270], [420, 392], [180, 392], [52, 270], [88, 118],
];
const CX = 300;
const CY = 225;

export function EcIntegrations({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(EC_COPY["ec.integrations"], section);
  const integrations = overlay(EC_INTEGRATIONS, c.integrations);
  return (
    <section id="integrations" className="bg-navy py-24 text-white lg:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="section-label !text-white/50">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)]">
              <Accented text={c.heading} />
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-white/65">{c.text}</p>
          </Reveal>
          <ul className="mt-9 space-y-3.5">
            {integrations.map((it) => {
              const Icon = ICONS[it.id] ?? ShoppingBag;
              return (
                <li key={it.id} className="flex gap-3">
                  <Icon size={17} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
                  <p className="text-[14px] leading-relaxed text-white/65">
                    <span className="font-bold text-white">{it.label}</span> — {it.copy}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-7" aria-hidden="true">
          <div className="relative mx-auto aspect-[600/440] w-full max-w-[640px] lg:sticky lg:top-32">
            <svg viewBox="0 0 600 440" className="absolute inset-0 h-full w-full" fill="none">
              <circle cx={CX} cy={CY} r="150" stroke="rgba(234,242,255,0.07)" />
              <circle cx={CX} cy={CY} r="96" stroke="rgba(234,242,255,0.05)" />
              {POS.map(([x, y], i) => (
                <g key={i}>
                  <line x1={CX} y1={CY} x2={x} y2={y} stroke="rgba(234,242,255,0.12)" />
                  <line
                    x1={CX}
                    y1={CY}
                    x2={x}
                    y2={y}
                    stroke="#ff5e1a"
                    strokeOpacity="0.8"
                    className="ec-flow"
                    style={{ animationDelay: `${-i * 0.6}s` }}
                  />
                </g>
              ))}
            </svg>

            {/* Store hub */}
            <div
              className="absolute grid w-[30%] place-items-center rounded-3xl border border-white/15 bg-[#0c1730] px-3 py-5 text-center shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]"
              style={{ left: `${(CX / 600) * 100}%`, top: `${(CY / 440) * 100}%`, transform: "translate(-50%, -50%)" }}
            >
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-flame">
                <ShoppingBag size={19} className="text-white" />
              </span>
              <p className="mt-2 text-[13px] font-bold sm:text-[15px]">{c.hubTitle}</p>
              <p className="text-[10px] text-white/45 sm:text-[11px]">{c.hubText}</p>
            </div>

            {integrations.map((it, i) => {
              const Icon = ICONS[it.id] ?? ShoppingBag;
              const [x, y] = POS[i];
              return (
                <div
                  key={it.id}
                  className="absolute flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/12 bg-navy px-2.5 py-1.5 text-[10px] font-semibold text-white/85 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-[12px]"
                  style={{ left: `${(x / 600) * 100}%`, top: `${(y / 440) * 100}%`, transform: "translate(-50%, -50%)" }}
                >
                  <Icon size={13} className="text-flame" />
                  {it.label}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
