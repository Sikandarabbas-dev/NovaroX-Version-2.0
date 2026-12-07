"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Bot,
  ChevronDown,
  Code2,
  Layers,
  Megaphone,
  Menu,
  PenTool,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { useSiteSettings } from "@/components/site/site-settings-context";
import type { NavEntry } from "@/lib/cms/collections/site-settings";

const EASE = [0.16, 1, 0.3, 1] as const;
// Menu items, the services dropdown and the header button come from CMS → Site settings.
const SERVICE_ICONS: Record<string, typeof Megaphone> = {
  megaphone: Megaphone,
  code: Code2,
  bag: ShoppingBag,
  bot: Bot,
  pen: PenTool,
  sparkles: Sparkles,
  layers: Layers,
};

type NavItem = Pick<NavEntry, "label" | "href">;

function NavHoverFx({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <>
      <motion.span
        aria-hidden="true"
        layoutId="nav-hover-bg"
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        className="absolute inset-0 rounded-full bg-white/[0.08]"
      />
      <motion.span
        aria-hidden="true"
        layoutId="nav-hover-line"
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        className="absolute inset-x-3 -bottom-[3px] h-[1.5px] rounded-full bg-flame"
      />
    </>
  );
}

function DesktopNavItem({
  item,
  active,
  onActivate,
}: {
  item: NavItem;
  active: boolean;
  onActivate: (label: string | null) => void;
}) {
  return (
    <a
      href={item.href}
      onMouseEnter={() => onActivate(item.label)}
      onMouseLeave={() => onActivate(null)}
      onFocus={() => onActivate(item.label)}
      onBlur={() => onActivate(null)}
      className="relative inline-flex rounded-full px-3 py-2 text-[13px] font-medium text-white transition-colors duration-300 hover:text-flame"
    >
      <NavHoverFx active={active} />
      <span className="relative z-10">{item.label}</span>
    </a>
  );
}

export function SiteHeader() {
  const { header, services: servicesMenu } = useSiteSettings();
  const NAV = header.nav;
  const SERVICES = servicesMenu.items;
  const servicesIndex = NAV.findIndex((item) => item.menu === "services");
  const BEFORE_SERVICES = servicesIndex === -1 ? NAV : NAV.slice(0, servicesIndex);
  const AFTER_SERVICES = servicesIndex === -1 ? [] : NAV.slice(servicesIndex + 1);
  const servicesLabel = servicesIndex === -1 ? "" : NAV[servicesIndex].label;
  const pathname = usePathname();
  const onHome = pathname === "/";
  const resolve = (href: string) => (href.startsWith("#") && !onHome ? `/${href}` : href);
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const closeTimer = useRef<number | null>(null);
  // Home only: the header has no background strip while it sits over the hero (#top). The
  // server HTML already renders it transparent, so there is no flash on load. An
  // IntersectionObserver (not a scroll threshold) decides when the hero is behind the header;
  // the first result is applied without a transition, so a page restored mid-scroll does not
  // animate its strip in late.
  const [pastHero, setPastHero] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const transparent = onHome && !pastHero && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!onHome) return;
    const hero = document.getElementById("top");
    if (!hero) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setPastHero(!entry.isIntersecting);
        if (!frame) frame = requestAnimationFrame(() => requestAnimationFrame(() => setHeroReady(true)));
      },
      // The hero counts as "behind the header" while any of it is below the header's bottom edge.
      { rootMargin: "-84px 0px 0px 0px" },
    );
    observer.observe(hero);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [onHome]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openServices = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setServicesOpen(true);
  };

  const closeServices = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setServicesOpen(false), 140);
  };

  return (
    <>
    <header
      data-transparent={transparent || undefined}
      className={`fixed inset-x-0 top-0 z-50 border-b ${
        !onHome || heroReady ? "transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500" : ""
      } ${
        transparent
          ? "border-transparent bg-transparent shadow-none [text-shadow:0_1px_14px_rgba(3,5,10,0.95)]"
          : `border-white/10 shadow-[0_16px_44px_-28px_rgba(0,0,0,0.9)] backdrop-blur-xl ${
              scrolled ? "bg-[#0b142b]/98" : "bg-[#0b142b]/88"
            }`
      }`}
    >
      <div className="wrap flex h-[78px] items-center justify-between gap-6 lg:h-[84px]">
        <a
          href={resolve("#top")}
          aria-label="NovaroX Digital — home"
          className="relative z-10 shrink-0"
        >
          <Image
            src="/brand/novarox-logo.png"
            alt="NovaroX Digital"
            width={196}
            height={66}
            priority
            className="h-8 w-auto sm:h-9 lg:h-[38px]"
          />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {BEFORE_SERVICES.map((item) => (
            <DesktopNavItem
              key={item.label}
              item={{ ...item, href: resolve(item.href) }}
              active={hovered === item.label}
              onActivate={setHovered}
            />
          ))}

          {servicesIndex !== -1 ? (
          <div
            className="relative"
            onMouseEnter={() => {
              openServices();
              setHovered(servicesLabel);
            }}
            onMouseLeave={() => {
              closeServices();
              setHovered(null);
            }}
            onFocusCapture={() => {
              openServices();
              setHovered(servicesLabel);
            }}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                closeServices();
                setHovered(null);
              }
            }}
          >
            <button
              type="button"
              aria-expanded={servicesOpen}
              aria-controls="services-menu"
              onClick={() => setServicesOpen((open) => !open)}
              className="relative inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium text-white transition-colors duration-300 hover:text-flame"
            >
              <NavHoverFx active={hovered === servicesLabel} />
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {servicesLabel}
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-300 ${servicesOpen ? "rotate-180" : ""}`}
                />
              </span>
            </button>

            <AnimatePresence>
              {servicesOpen ? (
                <motion.div
                  id="services-menu"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="absolute left-1/2 top-full w-[700px] -translate-x-1/2 pt-4"
                >
                  <div className="relative overflow-hidden rounded-[20px] border border-white/[0.09] bg-[linear-gradient(180deg,#111d3c_0%,#0a1329_100%)] shadow-[0_44px_100px_-36px_rgba(0,0,0,0.9),0_0_0_1px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.06)]">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-16 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,94,26,0.7),transparent)]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[420px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,94,26,0.12),transparent)]"
                    />

                    <p className="relative px-7 pt-5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white/40">
                      {header.menuTitle}
                    </p>

                    <div className="relative grid grid-cols-2 gap-x-2 px-3 pb-3 pt-2">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-5 left-1/2 top-3 w-px bg-white/[0.07]"
                      />
                      {SERVICES.map((service) => {
                        const Icon = SERVICE_ICONS[service.icon] ?? Layers;
                        return (
                          <a
                            key={service.label}
                            href={resolve(service.href)}
                            onClick={() => setServicesOpen(false)}
                            className="group/item flex items-start gap-4 rounded-2xl px-4 py-3.5 outline-none transition-colors duration-200 hover:bg-white/[0.045] focus-visible:bg-white/[0.06] focus-visible:ring-1 focus-visible:ring-flame/60"
                          >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-[linear-gradient(180deg,rgba(255,255,255,0.09),rgba(255,255,255,0.02))] text-flame shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-[background,color,box-shadow] duration-300 group-hover/item:bg-flame group-hover/item:text-white group-hover/item:shadow-[0_8px_22px_-8px_rgba(255,94,26,0.8)] group-focus-visible/item:bg-flame group-focus-visible/item:text-white">
                              <Icon size={17} strokeWidth={1.8} />
                            </span>
                            <span className="min-w-0 pt-0.5">
                              <span className="flex items-center gap-1.5 text-[14.5px] font-semibold tracking-[-0.01em] text-white">
                                {service.label}
                                <ArrowUpRight
                                  size={13}
                                  aria-hidden="true"
                                  className="-translate-x-1 text-flame opacity-0 transition-[opacity,transform] duration-300 group-hover/item:translate-x-0 group-hover/item:opacity-100 group-focus-visible/item:translate-x-0 group-focus-visible/item:opacity-100"
                                />
                              </span>
                              <span className="mt-1 block text-[12.5px] leading-[1.55] text-white/60">
                                {service.description}
                              </span>
                            </span>
                          </a>
                        );
                      })}
                    </div>

                    <InquiryCta
                      href={header.ctaHref}
                      onClick={() => setServicesOpen(false)}
                      className="group/cta relative flex items-center justify-between gap-4 border-t border-white/[0.07] bg-white/[0.025] px-7 py-4 outline-none transition-colors hover:bg-white/[0.045] focus-visible:bg-white/[0.06]"
                    >
                      <span className="text-[13.5px] font-semibold text-white">{header.menuPrompt}</span>
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-flame px-4 text-[12.5px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(255,94,26,0.9)] transition-[background-color,transform] duration-300 group-hover/cta:bg-[#ff7f4a] group-focus-visible/cta:ring-2 group-focus-visible/cta:ring-white/70">
                        {header.menuCtaLabel}
                        <ArrowUpRight
                          size={14}
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover/cta:-translate-y-px group-hover/cta:translate-x-px"
                        />
                      </span>
                    </InquiryCta>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
          ) : null}

          {AFTER_SERVICES.map((item) => (
            <DesktopNavItem
              key={item.label}
              item={{ ...item, href: resolve(item.href) }}
              active={hovered === item.label}
              onActivate={setHovered}
            />
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <InquiryCta href={header.ctaHref} className="hidden h-11 items-center gap-1.5 rounded-full bg-flame px-5 text-[13px] font-semibold text-white transition-colors duration-300 hover:bg-[#ff7f4a] sm:inline-flex">
            {header.ctaLabel}
            <ArrowUpRight size={15} />
          </InquiryCta>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-white/45 lg:hidden"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>

    <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 bottom-0 top-[78px] z-40 overflow-y-auto bg-[#0a1226] lg:hidden"
          >
            <div className="wrap flex min-h-full flex-col py-8">
              <nav aria-label="Mobile" className="flex flex-col">
                {NAV.map((item) => {
                  if (item.menu === "services") {
                    return (
                      <div key={item.label} className="border-b border-white/10">
                        <button
                          type="button"
                          onClick={() => setMobileServices((open) => !open)}
                          aria-expanded={mobileServices}
                          className="flex w-full items-center justify-between py-4 text-left font-sans text-2xl font-semibold text-white"
                        >
                          {item.label}
                          <ChevronDown
                            size={20}
                            className={`text-white/50 transition-transform duration-300 ${
                              mobileServices ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {mobileServices ? (
                            <motion.ul
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.35, ease: EASE }}
                              className="overflow-hidden"
                            >
                              {SERVICES.map((service) => {
                                const Icon = SERVICE_ICONS[service.icon] ?? Layers;
                                return (
                                  <li key={service.label}>
                                    <a
                                      href={resolve(service.href)}
                                      onClick={() => setMobileOpen(false)}
                                      className="flex items-center justify-between py-3 pl-1 text-[15px] text-white/65"
                                    >
                                      <span className="flex items-center gap-2.5">
                                        <Icon size={15} strokeWidth={1.8} className="text-flame/80" />
                                        {service.label}
                                      </span>
                                      <ArrowUpRight size={14} className="text-flame" />
                                    </a>
                                  </li>
                                );
                              })}
                              <li className="h-4" aria-hidden="true" />
                            </motion.ul>
                          ) : null}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <a
                      key={item.label}
                      href={resolve(item.href)}
                      onClick={() => setMobileOpen(false)}
                      className="border-b border-white/10 py-4 font-sans text-2xl font-semibold text-white transition-colors hover:text-flame"
                    >
                      {item.label}
                    </a>
                  );
                })}
              </nav>

              <InquiryCta
                href={header.ctaHref}
                onClick={() => setMobileOpen(false)}
                className="btn-primary mt-8 w-full"
              >
                {header.ctaLabel}
                <ArrowUpRight size={17} />
              </InquiryCta>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
