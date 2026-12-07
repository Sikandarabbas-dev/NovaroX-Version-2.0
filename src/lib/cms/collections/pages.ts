// CMS collection: website pages. One item per page:
//   - built-in pages (Home, About, Contact, Industries, Services and the six service pages) keep
//     their designed sections, in order. Each section can be moved, hidden or shown, and its copy
//     edited where the section exposes it (see src/lib/copy/*). Generic sections can be added
//     between them.
//   - custom pages (created in the admin, served at /<slug>) are made of generic sections only.
// Every page has its own SEO settings. The seed reproduces the pages exactly as they are in code,
// so importing changes nothing on the public site. Client-safe.

import { deriveFields, type CopyOptions } from "../derive";
import { GENERIC_SECTIONS } from "../sections/generic";
import { complete, objectSchema, type BlockType, type BlocksSpec, type FieldSpec, type ImageValue } from "../spec";
import { PAGE_COPY } from "@/lib/copy";

export type SectionDef = {
  type: string;
  label: string;
  hint?: string;
  /** The copy the section shows today. Without it the section can be moved and hidden only. */
  defaults?: Record<string, unknown>;
  options?: CopyOptions;
};

export type BuiltinPage = {
  slug: string;
  label: string;
  path: string;
  seo: { title: string; description: string };
  sections: SectionDef[];
};

const s = (type: string, label: string, hint?: string): SectionDef => ({ type, label, hint, ...PAGE_COPY[type] });

export const BUILTIN_PAGES: BuiltinPage[] = [
  {
    slug: "home",
    label: "Home",
    path: "/",
    seo: {
      title: "Digital Marketing, Web & AI Agency in Lahore | NovaroX",
      description:
        "NovaroX is a Lahore-based digital growth studio: digital marketing, web and e-commerce development, design and AI solutions for businesses worldwide.",
    },
    sections: [
      s("home.hero", "Hero", "The full-screen eagle hero."),
      s("home.logos", "Client logos", "The scrolling logo strip."),
      s("home.services", "Services"),
      s("home.about", "About NovaroX"),
      s("home.industries", "Industries"),
      s("home.process", "How we work"),
      s("home.pricing", "Pricing"),
      s("home.faq", "Frequently asked questions"),
    ],
  },
  {
    slug: "about",
    label: "About",
    path: "/about",
    seo: {
      title: "About NovaroX | Digital Growth & Technology Studio, Lahore",
      description:
        "NovaroX is a Lahore-based digital growth and technology studio, established in 2025, bringing marketing, design, development and AI together in one team.",
    },
    sections: [
      s("about.hero", "Hero"),
      s("about.who", "Who we are"),
      s("about.team", "Team", "The people are edited under Website → Team."),
      s("about.mission", "Mission and vision"),
      s("about.strategy", "Strategy"),
      s("about.services", "Services"),
      s("about.cta", "Call to action"),
    ],
  },
  {
    slug: "contact",
    label: "Contact",
    path: "/contact",
    seo: {
      title: "Contact NovaroX | Send a Project Inquiry or Book a Call",
      description:
        "Contact NovaroX about digital marketing, websites, e-commerce, design or AI. Send a project inquiry or book a 15-minute discovery call. We reply within 24 hours.",
    },
    sections: [
      s("contact.hero", "Hero"),
      s("contact.inquiry", "Inquiry form and contact details", "Contact details are edited under Website → Site settings."),
      s("contact.faq", "Frequently asked questions"),
    ],
  },
  {
    slug: "industries",
    label: "Industries",
    path: "/industries",
    seo: {
      title: "Digital Solutions by Industry | Pakistan & Global | NovaroX",
      description:
        "Industry-specific digital solutions from NovaroX: marketing, websites, e-commerce, design and AI for healthcare, retail, education, real estate and more.",
    },
    sections: [
      s("ind.hero", "Hero"),
      s("ind.grid", "Industries grid"),
      s("ind.challenges", "Challenges"),
      s("ind.solutions", "Solution map"),
      s("ind.experience", "Experience"),
      s("ind.process", "Process"),
      s("ind.faq", "Frequently asked questions"),
      s("ind.cta", "Call to action"),
    ],
  },
  {
    slug: "services",
    label: "Services",
    path: "/services",
    seo: {
      title: "Services: Marketing, Websites, E-Commerce, Design & AI | NovaroX",
      description:
        "All NovaroX services in one place: digital marketing, web development, e-commerce development, AI automation, graphic design and AI business solutions.",
    },
    sections: [
      s("services.hero", "Hero"),
      s("services.list", "Services list", "The services come from Website → Site settings → Services menu."),
      s("services.cta", "Call to action"),
    ],
  },
  {
    slug: "digital-marketing",
    label: "Digital Marketing",
    path: "/services/digital-marketing",
    seo: {
      title: "Digital Marketing Services & Agency | NovaroX",
      description:
        "Explore NovaroX digital marketing services, including performance marketing, Meta Ads, Google Ads, TikTok Ads, SEO and social media marketing for business growth.",
    },
    sections: [
      s("dm.hero", "Hero"),
      s("dm.intro", "Introduction"),
      s("dm.services", "Services grid"),
      s("dm.performance", "Performance marketing"),
      s("dm.paid", "Paid platforms"),
      s("dm.seo", "SEO"),
      s("dm.social", "Social media"),
      s("dm.process", "Process"),
      s("dm.why", "Why NovaroX"),
      s("dm.faq", "Frequently asked questions"),
      s("dm.cta", "Call to action"),
    ],
  },
  {
    slug: "web-development",
    label: "Web Development",
    path: "/services/web-development",
    seo: {
      title: "Web Development Services & Custom Websites | NovaroX",
      description:
        "Explore NovaroX web development services for custom websites, web applications, responsive experiences and modern digital solutions for businesses.",
    },
    sections: [
      s("wd.hero", "Hero"),
      s("wd.capabilities", "Capabilities"),
      s("wd.custom", "Custom builds"),
      s("wd.apps", "Web applications"),
      s("wd.tech", "Technology"),
      s("wd.responsive", "Responsive design"),
      s("wd.performance", "Performance"),
      s("wd.process", "Process"),
      s("wd.why", "Why NovaroX"),
      s("wd.faq", "Frequently asked questions"),
      s("wd.cta", "Call to action"),
    ],
  },
  {
    slug: "ecommerce-development",
    label: "E-Commerce Development",
    path: "/services/ecommerce-development",
    seo: {
      title: "E-Commerce Development Services | Online Stores | NovaroX",
      description:
        "E-commerce development services by NovaroX: custom online stores, Shopify builds, smooth checkout and SEO-ready product pages for Pakistan and worldwide.",
    },
    sections: [
      s("ec.hero", "Hero"),
      s("ec.solutions", "Solutions"),
      s("ec.custom", "Custom stores"),
      s("ec.platforms", "Platforms"),
      s("ec.catalog", "Catalogue"),
      s("ec.checkout", "Checkout"),
      s("ec.responsive", "Responsive design"),
      s("ec.seo", "SEO"),
      s("ec.integrations", "Integrations"),
      s("ec.process", "Process"),
      s("ec.why", "Why NovaroX"),
      s("ec.faq", "Frequently asked questions"),
      s("ec.cta", "Call to action"),
    ],
  },
  {
    slug: "ai-automation",
    label: "AI Automation",
    path: "/services/ai-automation",
    seo: {
      title: "AI Automation Services for Business Workflows | NovaroX",
      description:
        "AI automation services by NovaroX: workflow automation, AI chatbots, lead routing, document processing and system integrations, with human review built in.",
    },
    sections: [
      s("ai.hero", "Hero"),
      s("ai.solutions", "Solutions"),
      s("ai.workflows", "Workflows"),
      s("ai.chatbot", "Chatbots"),
      s("ai.integrations", "Integrations"),
      s("ai.process", "Process"),
      s("ai.why", "Why NovaroX"),
      s("ai.faq", "Frequently asked questions"),
      s("ai.cta", "Call to action"),
    ],
  },
  {
    slug: "graphic-designing",
    label: "Graphic Designing",
    path: "/services/graphic-designing",
    seo: {
      title: "Graphic Design Services in Pakistan & Worldwide | NovaroX",
      description:
        "Graphic design services by NovaroX: brand identity and logo design, social media graphics, ad creatives, print and marketing collateral for Pakistan and abroad.",
    },
    sections: [
      s("gd.hero", "Hero"),
      s("gd.services", "Services"),
      s("gd.identity", "Brand identity"),
      s("gd.toolkit", "Toolkit"),
      s("gd.process", "Process"),
      s("gd.why", "Why NovaroX"),
      s("gd.faq", "Frequently asked questions"),
      s("gd.cta", "Call to action"),
    ],
  },
  {
    slug: "ai-business-solutions",
    label: "AI Business Solutions",
    path: "/services/ai-business-solutions",
    seo: {
      title: "AI Business Solutions & AI Development Services | NovaroX",
      description:
        "Custom AI business solutions from NovaroX: AI-powered applications, data analysis, knowledge assistants and AI inside your systems, for Pakistan and abroad.",
    },
    sections: [
      s("abs.hero", "Hero"),
      s("abs.solutions", "Solutions"),
      s("abs.apps", "AI applications"),
      s("abs.insights", "Insights"),
      s("abs.integration", "Integration"),
      s("abs.process", "Process"),
      s("abs.why", "Why NovaroX"),
      s("abs.faq", "Frequently asked questions"),
      s("abs.cta", "Call to action"),
    ],
  },
];

export const BUILTIN_SLUGS = BUILTIN_PAGES.map((p) => p.slug);
export const builtinPage = (slug: string) => BUILTIN_PAGES.find((p) => p.slug === slug);

/** Custom pages live at /<slug>; these addresses are taken by the site or would be confusing. */
export const RESERVED_PAGE_SLUGS = new Set([
  ...BUILTIN_SLUGS,
  "admin", "api", "blogs", "blog", "book-a-call", "privacy", "terms", "disclaimer", "sitemap", "robots",
  "icon", "favicon", "images", "brand", "fonts", "_next", "new", "settings", "index", "page", "pages", "search",
]);
export const PAGE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const pagePath = (slug: string) => builtinPage(slug)?.path ?? `/${slug}`;

/* ------------------------------------------------------------------------------------------ */
/* Fields                                                                                      */

const sectionBlock = (d: SectionDef): BlockType => {
  const editable = d.defaults ? deriveFields(d.defaults, d.options) : [];
  return {
    type: d.type,
    label: d.label,
    hint: [d.hint, editable.length ? undefined : "This section's text is part of its design: you can move it or hide it."].filter(Boolean).join(" "),
    fields: editable,
    defaults: d.defaults,
  };
};

const ALL_BUILTIN_BLOCKS: BlockType[] = BUILTIN_PAGES.flatMap((p) => p.sections.map(sectionBlock));

const seoFields: FieldSpec = {
  kind: "group",
  key: "seo",
  label: "SEO",
  hint: "How the page appears in search results and when shared.",
  fields: [
    { kind: "text", key: "title", label: "SEO title", required: true, max: 70 },
    { kind: "text", key: "description", label: "Meta description", required: true, max: 170, multiline: true },
    { kind: "link", key: "canonical", label: "Canonical URL (optional)", hint: "Leave empty to use this page's own address." },
    { kind: "image", key: "ogImage", label: "Share image (optional)", hint: "Shown when the page is shared. Defaults to the NovaroX logo." },
    { kind: "bool", key: "noindex", label: "Hide from search engines (noindex)", hint: "Also leaves the page out of the sitemap." },
  ],
};

function sectionsField(types: BlockType[], singletons: string[]): BlocksSpec {
  // A page's own designed sections can be hidden and moved, not deleted.
  return {
    kind: "blocks",
    key: "sections",
    label: "Sections",
    hint: "Top to bottom, as on the page. Hidden sections stay here but aren't shown on the website.",
    types,
    hideable: true,
    singletons,
    permanent: singletons,
    maxItems: 60,
  };
}

/** The editor fields for one page. */
export function pageFields(slug: string): FieldSpec[] {
  const page = builtinPage(slug);
  if (page) {
    const own = page.sections.map(sectionBlock);
    return [{ kind: "hidden", key: "title", label: "Title" }, { kind: "hidden", key: "intro", label: "Introduction" }, sectionsField([...own, ...GENERIC_SECTIONS], own.map((b) => b.type)), seoFields];
  }
  return [
    { kind: "text", key: "title", label: "Page title (main heading)", required: true, max: 120 },
    { kind: "text", key: "intro", label: "Introduction under the title (optional)", multiline: true, max: 400 },
    sectionsField(GENERIC_SECTIONS, []),
    seoFields,
  ];
}

/** Every field any page can have: the collection's schemas accept all pages. */
const ALL_FIELDS: FieldSpec[] = [
  { kind: "text", key: "title", label: "Title", max: 120 },
  { kind: "text", key: "intro", label: "Introduction", multiline: true, max: 400 },
  sectionsField([...ALL_BUILTIN_BLOCKS, ...GENERIC_SECTIONS], []),
  seoFields,
];
export const pageDraftSchema = objectSchema(ALL_FIELDS, false);
export const pagePublishSchema = objectSchema(ALL_FIELDS, true);

/* ------------------------------------------------------------------------------------------ */
/* Data                                                                                        */

export type PageSeo = { title: string; description: string; canonical: string; ogImage: ImageValue; noindex: boolean };
export type PageSection = { type: string; hidden?: boolean; [key: string]: unknown };
export type PageData = { title: string; intro: string; seo: PageSeo; sections: PageSection[] };

const seoOf = (seo: { title: string; description: string }): PageSeo => ({ ...seo, canonical: "", ogImage: { src: "", alt: "" }, noindex: false });

export function builtinPageSeed(page: BuiltinPage): PageData {
  return {
    title: page.label,
    intro: "",
    seo: seoOf(page.seo),
    sections: page.sections.map((d) => ({ type: d.type, hidden: false, ...(d.defaults ? structuredClone(d.defaults) : {}) })),
  };
}

export const pagesSeed = () => BUILTIN_PAGES.map((p) => ({ slug: p.slug, data: builtinPageSeed(p) as unknown as Record<string, unknown> }));

export function newCustomPageData(title: string): PageData {
  return {
    title,
    intro: "",
    seo: seoOf({ title: `${title} | NovaroX`.slice(0, 70), description: "" }),
    sections: [],
  };
}

/**
 * Adds any built-in section missing from stored data (a section added to the code after the page
 * was imported) at its place in the code order, so the editor and the website agree.
 */
export function withBuiltinSections<T extends { sections: PageSection[] }>(slug: string, data: T): T {
  const page = builtinPage(slug);
  if (!page || !Array.isArray(data.sections)) return data;
  const sections = [...data.sections];
  const present = new Set(sections.map((sec) => sec.type));
  page.sections.forEach((def, i) => {
    if (present.has(def.type)) return;
    const before = page.sections.slice(0, i).map((d) => d.type);
    const at = sections.reduce((pos, sec, j) => (before.includes(sec.type) ? j + 1 : pos), 0);
    sections.splice(at, 0, { type: def.type, hidden: false, ...(def.defaults ? structuredClone(def.defaults) : {}) });
  });
  return { ...data, sections };
}

/**
 * Stored page data brought up to today's fields: copy a section gained since the data was saved
 * comes from the code defaults, and missing built-in sections are put back in place. Used by the
 * public reader, and by the engine on restore/publish/schedule so old versions stay usable.
 */
export function upgradePageData(slug: string, data: unknown): PageData {
  const builtin = builtinPage(slug);
  return withBuiltinSections(slug, complete(pageFields(slug), data, builtin ? builtinPageSeed(builtin) : undefined) as unknown as PageData);
}

/** The block types (with their copy defaults) a page's sections are completed against. */
export function pageBlocksSpec(slug: string): BlocksSpec {
  return pageFields(slug).find((f): f is BlocksSpec => f.kind === "blocks")!;
}
