import { ArrowUpRight, Check } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { HOME_COPY } from "@/lib/copy/home";

type Copy = {
  label: string;
  heading: string;
  text: string;
  plans: {
    name: string;
    description: string;
    price: string;
    priceNote: string;
    features: string[];
    services: string[];
    cta: string;
    featured: boolean;
  }[];
  recommendedLabel: string;
  priceLabel: string;
  includedLabel: string;
  scopeLabel: string;
  noteLead: string;
  note: string;
  customLabel: string;
};

// Prices, features and scope are edited in the CMS (Pages → Home → Pricing); the defaults are
// PLANS in src/lib/content.ts.
export function Pricing({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(HOME_COPY["home.pricing"], section);
  return (
    <section id="pricing" className="relative bg-white py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(1.9rem,3.4vw,3rem)] font-bold leading-[1.06] tracking-[-0.035em] text-navy">
              <Accented text={c.heading} as="span" className="text-flame" />
            </h2>
          </div>
          <p className="max-w-md text-[15.5px] leading-relaxed text-steel lg:col-span-5 lg:ml-auto">{c.text}</p>
        </div>

        <div className="mt-14 grid items-stretch gap-5 md:grid-cols-3 lg:mt-16">
          {c.plans.map((plan, index) => {
            const featured = Boolean(plan.featured);
            return (
              <Reveal key={index} delay={index * 0.08} className="h-full">
                <article
                  className={`group relative flex h-full flex-col rounded-[24px] border p-7 transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1 lg:p-8 ${
                    featured
                      ? "border-navy bg-navy text-white shadow-[0_40px_90px_-45px_rgba(16,27,53,0.8)]"
                      : "border-navy/10 bg-white text-navy hover:border-navy/25 hover:shadow-[0_30px_70px_-45px_rgba(16,27,53,0.45)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[20px] font-bold tracking-[-0.02em]">{plan.name}</h3>
                    {featured ? (
                      <span className="rounded-full bg-flame px-2.5 py-1 text-[11px] font-semibold text-white">
                        {c.recommendedLabel}
                      </span>
                    ) : null}
                  </div>
                  <p className={`mt-2 text-[14px] leading-relaxed ${featured ? "text-white/65" : "text-steel"}`}>
                    {plan.description}
                  </p>

                  <p className="mt-7 flex items-baseline gap-2">
                    <span className="text-[clamp(2.6rem,4.2vw,3.25rem)] font-bold leading-none tracking-[-0.045em]">
                      {plan.price}
                    </span>
                    <span className={`text-[13px] font-medium ${featured ? "text-white/55" : "text-steel/80"}`}>
                      {plan.priceNote}
                    </span>
                  </p>
                  <p className={`mt-1.5 text-[12px] ${featured ? "text-white/45" : "text-steel/70"}`}>{c.priceLabel}</p>

                  <div className={`my-7 h-px ${featured ? "bg-white/12" : "bg-navy/10"}`} />

                  <p className={`text-[12px] font-semibold uppercase tracking-[0.14em] ${featured ? "text-white/50" : "text-steel/70"}`}>
                    {c.includedLabel}
                  </p>
                  <ul className="mt-4 flex flex-1 flex-col gap-3">
                    {plan.features.map((feature, fi) => (
                      <li key={fi} className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                            featured ? "bg-flame text-white" : "bg-ice text-navy"
                          }`}
                        >
                          <Check size={11} strokeWidth={3} />
                        </span>
                        <span className={`text-[14px] leading-snug ${featured ? "text-white/85" : "text-navy/85"}`}>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <p className={`mt-7 text-[12px] font-semibold uppercase tracking-[0.14em] ${featured ? "text-white/50" : "text-steel/70"}`}>
                    {c.scopeLabel}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {plan.services.map((service, si) => (
                      <span
                        key={si}
                        className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${
                          featured ? "bg-white/10 text-white/80" : "bg-mist text-steel"
                        }`}
                      >
                        {service}
                      </span>
                    ))}
                  </div>

                  <InquiryCta
                    className={`mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold transition-[background-color,color,transform] duration-300 hover:-translate-y-px ${
                      featured ? "bg-flame text-white hover:bg-[#ff7440]" : "bg-navy text-white hover:bg-[#1b2a4f]"
                    }`}
                  >
                    {plan.cta}
                    <ArrowUpRight size={15} />
                  </InquiryCta>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-4 rounded-2xl bg-mist p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <p className="max-w-2xl text-[14px] leading-relaxed text-steel">
            <span className="font-semibold text-navy">{c.noteLead}</span>
            {` ${c.note}`}
          </p>
          <InquiryCta className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-[6px] transition-colors hover:text-flame">
            {c.customLabel}
            <ArrowUpRight size={15} />
          </InquiryCta>
        </div>
      </div>
    </section>
  );
}
