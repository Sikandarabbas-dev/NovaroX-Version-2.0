import Image from "next/image";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/cms/public";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { SocialLinks } from "@/components/ui/social-links";
import { ConsentSettingsLink } from "@/components/analytics/google-analytics";

// Every text and link here comes from CMS → Site settings (Footer, Services, Contact details).
export async function SiteFooter({ home = true }: { home?: boolean }) {
  const { data: settings } = await getSiteSettings();
  const { footer, contact } = settings;
  const phone = contact.phones[0];
  const resolve = (href: string) => (href.startsWith("#") && !home ? `/${href}` : href);

  return (
    <footer id="contact" className="relative overflow-hidden bg-ink text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-flame/50 to-transparent"
      />
      <div className="wrap relative z-10 pb-8 pt-16 lg:pt-20">
        <div className="grid gap-12 pb-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Image
              src="/brand/novarox-logo.png"
              alt="NovaroX Digital"
              width={196}
              height={66}
              className="h-9 w-auto"
            />
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-white/45">
              {footer.tagline}
            </p>
            <SocialLinks className="mt-7" />
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35">
              {footer.quickLinksTitle}
            </h2>
            <ul className="mt-5 space-y-2.5">
              {footer.quickLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={resolve(item.href)}
                    className="text-[12.5px] text-white/55 transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35">
              {footer.servicesTitle}
            </h2>
            <ul className="mt-5 space-y-2.5">
              {settings.services.items.map((service) => (
                <li key={service.label}>
                  <a
                    href={resolve(service.href)}
                    className="text-[12.5px] text-white/55 transition-colors hover:text-white"
                  >
                    {service.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35">
              {footer.contactTitle}
            </h2>
            <ul className="mt-5 space-y-3.5 text-[12.5px] text-white/55">
              <li className="flex items-start gap-2.5">
                <Mail size={14} className="mt-0.5 shrink-0 text-flame" />
                <a
                  href={`mailto:${contact.email}`}
                  className="break-all transition-colors hover:text-white"
                >
                  {contact.email}
                </a>
              </li>
              {phone ? (
                <li className="flex items-start gap-2.5">
                  <Phone size={14} className="mt-0.5 shrink-0 text-flame" />
                  <a href={`tel:${phone.e164}`} className="transition-colors hover:text-white">
                    {phone.localLabel || phone.label}
                  </a>
                </li>
              ) : null}
              <li className="flex items-start gap-2.5">
                <MapPin size={14} className="mt-0.5 shrink-0 text-flame" />
                <span>{contact.addressLine}</span>
              </li>
            </ul>
            {footer.ctaLabel ? (
            <InquiryCta href={footer.ctaHref} className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-flame px-5 text-[12.5px] font-semibold text-white transition-colors duration-300 hover:bg-[#ff7f4a]">
              {footer.ctaLabel}
              <ArrowUpRight size={14} />
            </InquiryCta>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-white/30">
            {footer.copyright}
          </p>
          <p className="flex flex-wrap items-center gap-2 text-[11px] text-white/30">
            {footer.legalLinks.map((item, i) => (
              <span key={item.label} className="flex items-center gap-2">
                {i > 0 ? (
                  <span aria-hidden="true" className="text-white/20">
                    |
                  </span>
                ) : null}
                <a href={resolve(item.href)} className="transition-colors hover:text-white">
                  {item.label}
                </a>
              </span>
            ))}
            <ConsentSettingsLink className="transition-colors hover:text-white before:mr-2 before:text-white/20 before:content-['|']" />
          </p>
        </div>
      </div>
    </footer>
  );
}
