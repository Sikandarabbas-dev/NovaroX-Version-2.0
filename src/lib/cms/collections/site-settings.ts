// CMS collection: site-wide settings (one item, slug "global"): business contact details,
// social links, header navigation and its services menu, footer content and links, the main
// call-to-action buttons and the default SEO values. The seed is the content the site shows today
// (siteConfig, the header/footer components and src/lib/content.ts), so importing it changes
// nothing on the public site.

import { siteConfig } from "@/lib/site-config";
import { NAV, SERVICES } from "@/lib/content";
import { objectSchema, type FieldSpec, type ImageValue } from "../spec";

export const SITE_SETTINGS_SLUG = "global";

export const SERVICE_ICON_OPTIONS = [
  { value: "megaphone", label: "Megaphone (marketing)" },
  { value: "code", label: "Code (web)" },
  { value: "bag", label: "Shopping bag (e-commerce)" },
  { value: "bot", label: "Robot (automation)" },
  { value: "pen", label: "Pen (design)" },
  { value: "sparkles", label: "Sparkles (AI)" },
  { value: "layers", label: "Layers (general)" },
] as const;

const link = (key: string, label: string, hint?: string, required = false): FieldSpec => ({ kind: "link", key, label, hint, required });

export const siteSettingsFields: FieldSpec[] = [
  {
    kind: "group",
    key: "contact",
    label: "Business contact details",
    hint: "Shown in the footer, on the Contact page, in forms' fallback messages and in search-engine data.",
    fields: [
      { kind: "text", key: "email", label: "Email address", required: true, max: 120 },
      {
        kind: "list",
        key: "phones",
        label: "Phone numbers",
        itemLabel: "Phone",
        titleKey: "label",
        minItems: 1,
        maxItems: 4,
        hint: "The first number is the main one (Contact page, footer, structured data).",
        fields: [
          { kind: "text", key: "label", label: "Shown as (international)", required: true, max: 40, placeholder: "+92 329 986 5814" },
          { kind: "text", key: "localLabel", label: "Shown in the footer (local format)", max: 40, hint: "Optional, e.g. 0329-9865814. Empty = use the international format." },
          { kind: "text", key: "e164", label: "Dial number (E.164)", required: true, max: 20, hint: "Digits with country code, used for tap-to-call, e.g. +923299865814." },
        ],
      },
      { kind: "text", key: "addressLine", label: "Location (shown)", required: true, max: 120 },
      { kind: "text", key: "city", label: "City", required: true, max: 60 },
      { kind: "text", key: "country", label: "Country", required: true, max: 60 },
      { kind: "text", key: "serving", label: "Service area line", max: 120 },
      { kind: "text", key: "replyTime", label: "Reply-time promise (Contact page)", max: 120 },
    ],
  },
  {
    kind: "group",
    key: "social",
    label: "Social links",
    hint: "Leave a field empty to hide that icon. Links open in a new tab.",
    fields: [
      link("linkedin", "LinkedIn"),
      link("tiktok", "TikTok"),
      link("facebook", "Facebook"),
      link("personalWebsite", "Website icon", "The globe icon. It currently points to the founder's personal website."),
    ],
  },
  {
    kind: "group",
    key: "header",
    label: "Header navigation",
    fields: [
      {
        kind: "list",
        key: "nav",
        label: "Menu items",
        itemLabel: "Menu item",
        titleKey: "label",
        minItems: 1,
        maxItems: 9,
        hint: "Order matters. Use the “Services menu” type for the item that opens the services dropdown.",
        fields: [
          { kind: "text", key: "label", label: "Label", required: true, max: 30 },
          link("href", "Link", "e.g. /about, /blogs, or #services for a section of the home page."),
          {
            kind: "select",
            key: "menu",
            label: "Type",
            options: [
              { value: "link", label: "Link" },
              { value: "services", label: "Services menu (dropdown)" },
            ],
          },
        ],
      },
      { kind: "text", key: "ctaLabel", label: "Header button label", required: true, max: 30 },
      link("ctaHref", "Header button link", "Default /contact#inquiry-form (scrolls to the form on the Contact page)."),
      { kind: "text", key: "menuTitle", label: "Services menu: heading", max: 40 },
      { kind: "text", key: "menuPrompt", label: "Services menu: bottom prompt", max: 60 },
      { kind: "text", key: "menuCtaLabel", label: "Services menu: button label", max: 30 },
    ],
  },
  {
    kind: "group",
    key: "services",
    label: "Services list (menu and footer)",
    fields: [
      {
        kind: "list",
        key: "items",
        label: "Services",
        itemLabel: "Service",
        titleKey: "label",
        minItems: 1,
        maxItems: 12,
        hint: "Shown in the header's services dropdown and the footer's services column.",
        fields: [
          { kind: "text", key: "label", label: "Name", required: true, max: 50 },
          { kind: "text", key: "description", label: "Short description (dropdown)", max: 160, multiline: true },
          link("href", "Link"),
          { kind: "select", key: "icon", label: "Icon", options: SERVICE_ICON_OPTIONS },
        ],
      },
    ],
  },
  {
    kind: "group",
    key: "footer",
    label: "Footer",
    fields: [
      { kind: "text", key: "tagline", label: "Text under the logo", max: 240, multiline: true },
      { kind: "text", key: "quickLinksTitle", label: "Quick links heading", max: 40 },
      {
        kind: "list",
        key: "quickLinks",
        label: "Quick links",
        itemLabel: "Link",
        titleKey: "label",
        maxItems: 12,
        fields: [
          { kind: "text", key: "label", label: "Label", required: true, max: 40 },
          link("href", "Link", undefined, true),
        ],
      },
      { kind: "text", key: "servicesTitle", label: "Services heading", max: 40 },
      { kind: "text", key: "contactTitle", label: "Contact heading", max: 40 },
      { kind: "text", key: "ctaLabel", label: "Footer button label", max: 30 },
      link("ctaHref", "Footer button link"),
      { kind: "text", key: "copyright", label: "Copyright line", max: 120 },
      {
        kind: "list",
        key: "legalLinks",
        label: "Bottom links",
        itemLabel: "Link",
        titleKey: "label",
        maxItems: 8,
        hint: "“Cookie settings” is added automatically when analytics are switched on.",
        fields: [
          { kind: "text", key: "label", label: "Label", required: true, max: 40 },
          link("href", "Link", undefined, true),
        ],
      },
    ],
  },
  {
    kind: "group",
    key: "seo",
    label: "Default SEO",
    hint: "Used by pages that don't set their own values, and for link previews.",
    fields: [
      { kind: "text", key: "siteName", label: "Site name", required: true, max: 60 },
      { kind: "text", key: "defaultTitle", label: "Default page title", required: true, max: 70 },
      { kind: "text", key: "defaultDescription", label: "Default meta description", required: true, max: 170, multiline: true },
      { kind: "image", key: "ogImage", label: "Default share image (Open Graph)", hint: "1200×630 works best." },
    ],
  },
];

export type NavEntry = { label: string; href: string; menu: "link" | "services" };
export type LinkEntry = { label: string; href: string };
export type ServiceMenuEntry = { label: string; description: string; href: string; icon: (typeof SERVICE_ICON_OPTIONS)[number]["value"] };

export type SiteSettings = {
  contact: {
    email: string;
    phones: { label: string; localLabel: string; e164: string }[];
    addressLine: string;
    city: string;
    country: string;
    serving: string;
    replyTime: string;
  };
  social: { linkedin: string; tiktok: string; facebook: string; personalWebsite: string };
  header: { nav: NavEntry[]; ctaLabel: string; ctaHref: string; menuTitle: string; menuPrompt: string; menuCtaLabel: string };
  services: { items: ServiceMenuEntry[] };
  footer: {
    tagline: string;
    quickLinksTitle: string;
    quickLinks: LinkEntry[];
    servicesTitle: string;
    contactTitle: string;
    ctaLabel: string;
    ctaHref: string;
    copyright: string;
    legalLinks: LinkEntry[];
  };
  seo: { siteName: string; defaultTitle: string; defaultDescription: string; ogImage: ImageValue };
};

export const siteSettingsDraftSchema = objectSchema(siteSettingsFields, false);
export const siteSettingsPublishSchema = objectSchema(siteSettingsFields, true);

const SERVICE_ICONS: Record<string, ServiceMenuEntry["icon"]> = {
  "digital-marketing": "megaphone",
  "web-development": "code",
  "ecommerce-development": "bag",
  "ai-automation": "bot",
  "graphic-designing": "pen",
  "ai-business-solutions": "sparkles",
};

export const INQUIRY_HREF = "/contact#inquiry-form";

/** What the site shows today; imported once, and the fallback without a database. */
export function siteSettingsSeed(): SiteSettings {
  return {
    contact: {
      email: siteConfig.email,
      phones: siteConfig.phones.map((p, i) => ({ label: p.label, localLabel: i === 0 ? "0329-9865814" : "", e164: p.e164 })),
      addressLine: siteConfig.address.line,
      city: siteConfig.address.city,
      country: siteConfig.address.country,
      serving: siteConfig.address.serving,
      replyTime: "We reply within 24 hours.",
    },
    social: {
      linkedin: siteConfig.linkedin,
      tiktok: siteConfig.tiktok,
      facebook: siteConfig.facebook,
      personalWebsite: siteConfig.personalWebsite,
    },
    header: {
      nav: NAV.filter((n) => !n.planned).map((n) => ({ label: n.label, href: n.href, menu: n.label === "Services" ? "services" : "link" })),
      ctaLabel: "Let’s Talk",
      ctaHref: INQUIRY_HREF,
      menuTitle: "Our services",
      menuPrompt: "Not sure where to start?",
      menuCtaLabel: "Talk to us",
    },
    services: {
      items: SERVICES.map((s) => ({
        label: s.title,
        description: s.description,
        href: SERVICE_ICONS[s.slug] ? `/services/${s.slug}` : "#services",
        icon: SERVICE_ICONS[s.slug] ?? "layers",
      })),
    },
    footer: {
      tagline: "A digital growth and technology studio. Strategy, design, engineering and AI under one roof.",
      quickLinksTitle: "Quick Links",
      quickLinks: [
        { label: "Home", href: "#top" },
        { label: "About", href: "/about" },
        { label: "Industries", href: "/industries" },
        { label: "Blogs", href: "/blogs" },
        { label: "Contact", href: "/contact" },
      ],
      servicesTitle: "Our Services",
      contactTitle: "Contact",
      ctaLabel: "Start a Project",
      ctaHref: INQUIRY_HREF,
      copyright: "© 2026 NovaroX Digital. All rights reserved.",
      legalLinks: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms & Conditions", href: "/terms" },
        { label: "Disclaimer", href: "/disclaimer" },
      ],
    },
    seo: {
      siteName: siteConfig.name,
      defaultTitle: "NovaroX Digital — Growth, engineered.",
      defaultDescription:
        "NovaroX Digital combines digital marketing, modern web development and AI-powered solutions to help businesses grow, compete and scale.",
      ogImage: { src: "/brand/novarox-logo.png", alt: "NovaroX" },
    },
  };
}
