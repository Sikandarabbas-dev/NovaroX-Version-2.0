// Content for /services/web-development.
//
// Source-of-truth notes (keep claims verifiable):
// - Next.js builds, CMS setup, weekly increments, 30-day hypercare, handover docs and an
//   optional support retainer are stated in src/lib/content.ts (SERVICES, PROCESS, FAQS).
// - Lahore base + remote work with international clients is stated in src/lib/faqs.ts.
// - React, TypeScript and Tailwind CSS are the stack of NovaroX's own website (this repo).
// - Integrations named (HubSpot, GA4, your CMS) come from the home-page FAQ.
// Do not add prices, fixed timelines, client projects or technologies not listed above.

// Real website screenshots (captured from the live sites) used in the page visuals.
// Each website appears in one section only; the responsive section intentionally
// shows one website at three real viewport widths.
export type SitePreview = { src: string; width: number; height: number; alt: string; route: string };

const shot = (file: string, route: string, alt: string, width = 2160, height = 1350): SitePreview => ({
  src: `/images/web-development/previews/${file}.webp`,
  width,
  height,
  alt,
  route,
});

export const PREVIEWS = {
  hero: shot("novaroxdigital-home", "novaroxdigital.com", "NovaroX Digital website homepage on desktop"),
  heroMobile: shot("novaroxdigital-mobile", "novaroxdigital.com", "NovaroX Digital website homepage on mobile", 1170, 2532),
  custom: shot("sikandarabbas-home", "sikandarabbas.me", "Sikandar Abbas portfolio website homepage"),
  responsive: {
    desktop: shot("novarox-v2-desktop", "novaroxdigital.com", "NovaroX website homepage at desktop width"),
    tablet: shot("novarox-v2-tablet", "novaroxdigital.com", "NovaroX website homepage at tablet width", 1536, 2048),
    mobile: shot("novarox-v2-mobile", "novaroxdigital.com", "NovaroX website homepage at mobile width", 1170, 2532),
  },
} as const;

export type WdCapability = {
  index: string;
  id: "business" | "custom" | "webapp" | "landing";
  title: string;
  description: string;
  highlights: string[];
  /** Real page of a NovaroX-built website (voplet.com) shown in the preview frame. */
  preview: SitePreview;
};

export const WD_CAPABILITIES: WdCapability[] = [
  {
    index: "01",
    id: "business",
    title: "Business & Corporate Websites",
    description:
      "Professional websites for businesses, service providers and growing brands — structured to explain what you do, build credibility and guide visitors toward an inquiry.",
    highlights: ["Clear service architecture", "Credibility-first layouts", "Inquiry-ready pages"],
    preview: shot("voplet-home", "voplet.com", "VOPLET business website homepage"),
  },
  {
    index: "02",
    id: "custom",
    title: "Custom Website Development",
    description:
      "Websites developed around your specific requirements, content and brand identity instead of a fixed template — including redesigns of existing sites that need modernising.",
    highlights: ["Bespoke components", "Brand-aligned interface", "Redesign & modernisation"],
    preview: shot("voplet-services", "voplet.com/services", "VOPLET website services page"),
  },
  {
    index: "03",
    id: "webapp",
    title: "Web Application Development",
    description:
      "Interactive browser-based applications, client portals and custom digital tools that let people sign in, submit, track and manage information.",
    highlights: ["Client & user portals", "Interactive workflows", "API-connected data"],
    preview: shot("voplet-contact", "voplet.com/contact", "VOPLET website contact page with inquiry form"),
  },
  {
    index: "04",
    id: "landing",
    title: "Landing Page Development",
    description:
      "Focused pages built around a single service, campaign or conversion goal — with a clear message, fast mobile loading and frictionless lead capture.",
    highlights: ["One clear goal", "Fast on mobile", "Tracked lead capture"],
    preview: shot("voplet-industries", "voplet.com/industries", "VOPLET website industries page"),
  },
];

export const CUSTOM_BUILD_FEATURES: { title: string; copy: string }[] = [
  {
    title: "Custom website architecture",
    copy: "Page structures and navigation planned around how your buyers actually evaluate your services.",
  },
  {
    title: "Brand-aligned interface development",
    copy: "Typography, spacing, colour and motion implemented to reflect your identity — not a theme’s.",
  },
  {
    title: "Responsive page structures",
    copy: "Layouts designed to reflow cleanly from wide desktop screens down to small phones.",
  },
  {
    title: "Interactive components",
    copy: "Accordions, tabs, sliders and filters built to be keyboard-friendly and accessible.",
  },
  {
    title: "Contact forms & lead capture",
    copy: "Validated forms with clear error and success states, routed to the inbox or tool you use.",
  },
  {
    title: "Relevant third-party integrations",
    copy: "Analytics, CRM, booking links or your CMS — connected only where they serve the project.",
  },
];

export const WEB_APP_POINTS: string[] = [
  "Custom web applications",
  "User and client portals",
  "Interactive browser-based tools",
  "Business process interfaces",
  "API integrations",
  "Application architecture & functionality",
];

export const WEB_APP_LAYERS: { id: string; layer: string; role: string; details: string[] }[] = [
  {
    id: "ui",
    layer: "User Interface",
    role: "What people see and use",
    details: ["Responsive screens & forms", "Role-based views", "Instant validation & feedback"],
  },
  {
    id: "logic",
    layer: "Application Logic",
    role: "Rules, routing & workflows",
    details: ["Request handling", "Multi-step processes", "Permissions & error handling"],
  },
  {
    id: "data",
    layer: "APIs and Data",
    role: "Where information lives & moves",
    details: ["REST / JSON APIs", "Third-party services", "Structured, validated data"],
  },
];

export type WdTechArea = {
  id: "frontend" | "backend" | "api";
  title: string;
  summary: string;
  capabilities: string[];
  fileName: string;
  code: CodeToken[][];
  preview: "frontend" | "backend" | "api";
};

// Minimal token format so the editor can syntax-highlight without a library.
export type CodeToken = { t: string; k?: "kw" | "str" | "fn" | "tag" | "attr" | "cm" | "pun" };

export const TECH_AREAS: WdTechArea[] = [
  {
    id: "frontend",
    title: "Frontend Development",
    summary:
      "Responsive interfaces, layouts, interactions and user-experience implementation — the part of your website people see and touch.",
    capabilities: [
      "Component-based interfaces",
      "Mobile-first responsive layouts",
      "Accessible, keyboard-friendly interactions",
      "Smooth, lightweight motion",
    ],
    fileName: "components/service-hero.tsx",
    code: [
      [{ t: "export function ", k: "kw" }, { t: "ServiceHero", k: "fn" }, { t: "() {", k: "pun" }],
      [{ t: "  return (", k: "pun" }],
      [{ t: "    <section ", k: "tag" }, { t: "className", k: "attr" }, { t: "=" }, { t: '"hero"', k: "str" }, { t: ">", k: "tag" }],
      [{ t: "      <h1>", k: "tag" }, { t: "Built to perform" }, { t: "</h1>", k: "tag" }],
      [{ t: "      <p>", k: "tag" }, { t: "Fast, accessible, responsive." }, { t: "</p>", k: "tag" }],
      [{ t: "      <a ", k: "tag" }, { t: "href", k: "attr" }, { t: "=" }, { t: '"/contact"', k: "str" }, { t: ">", k: "tag" }, { t: "Start a project" }, { t: "</a>", k: "tag" }],
      [{ t: "    </section>", k: "tag" }],
      [{ t: "  );", k: "pun" }],
      [{ t: "}", k: "pun" }],
    ],
    preview: "frontend",
  },
  {
    id: "backend",
    title: "Backend Development",
    summary:
      "Application logic, server-side functionality and data handling — the reliable machinery that processes requests and keeps information safe.",
    capabilities: [
      "Server-side request handling",
      "Input validation & error handling",
      "Form processing & workflows",
      "CMS setup & content structure",
    ],
    fileName: "app/api/inquiry/route.ts",
    code: [
      [{ t: "// illustrative example", k: "cm" }],
      [{ t: "export async function ", k: "kw" }, { t: "POST", k: "fn" }, { t: "(req) {", k: "pun" }],
      [{ t: "  const ", k: "kw" }, { t: "data = " }, { t: "await ", k: "kw" }, { t: "req.", k: "pun" }, { t: "json", k: "fn" }, { t: "();", k: "pun" }],
      [{ t: "  if ", k: "kw" }, { t: "(!" }, { t: "isValid", k: "fn" }, { t: "(data)) {", k: "pun" }],
      [{ t: "    return ", k: "kw" }, { t: "error", k: "fn" }, { t: "(" }, { t: "400", k: "str" }, { t: ");", k: "pun" }],
      [{ t: "  }", k: "pun" }],
      [{ t: "  await ", k: "kw" }, { t: "save", k: "fn" }, { t: "(data);", k: "pun" }],
      [{ t: "  return ", k: "kw" }, { t: "ok", k: "fn" }, { t: "();", k: "pun" }],
      [{ t: "}", k: "pun" }],
    ],
    preview: "backend",
  },
  {
    id: "api",
    title: "API & Third-Party Integrations",
    summary:
      "Connecting websites and applications with the external systems you already rely on — so data moves without manual copying.",
    capabilities: [
      "REST / JSON API integration",
      "CRM & lead routing (e.g. HubSpot)",
      "Analytics events (e.g. GA4)",
      "Graceful fallbacks when a service is down",
    ],
    fileName: "lib/integrations.ts",
    code: [
      [{ t: "// illustrative example", k: "cm" }],
      [{ t: "export async function ", k: "kw" }, { t: "sendLead", k: "fn" }, { t: "(lead) {", k: "pun" }],
      [{ t: "  const ", k: "kw" }, { t: "results = " }, { t: "await ", k: "kw" }, { t: "Promise.", k: "pun" }, { t: "allSettled", k: "fn" }, { t: "([", k: "pun" }],
      [{ t: "    crm.", k: "pun" }, { t: "createContact", k: "fn" }, { t: "(lead)," }],
      [{ t: "    analytics.", k: "pun" }, { t: "track", k: "fn" }, { t: "(" }, { t: '"lead"', k: "str" }, { t: ")," }],
      [{ t: "  ]);", k: "pun" }],
      [{ t: "  return ", k: "kw" }, { t: "results;", k: "pun" }],
      [{ t: "}", k: "pun" }],
    ],
    preview: "api",
  },
];

// Technologies evidenced by NovaroX's existing content and its own website build.
export const VERIFIED_STACK: string[] = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Semantic HTML & CSS",
  "CMS setup",
  "REST / JSON APIs",
];

export const RESPONSIVE_POINTS: { title: string; copy: string }[] = [
  { title: "Mobile-first development", copy: "We start with the smallest screen and enhance upward." },
  { title: "Desktop, tablet & mobile layouts", copy: "Each breakpoint gets an intentional layout, not a squeezed one." },
  { title: "Responsive typography", copy: "Type scales fluidly so headings stay readable everywhere." },
  { title: "Flexible media", copy: "Images and video resize and load at the right size for each device." },
  { title: "Touch-friendly navigation", copy: "Comfortable tap targets and menus designed for thumbs." },
  { title: "Cross-browser testing", copy: "Checked in modern browsers before launch, not after." },
];

export const PIPELINE_STAGES: { id: string; label: string; title: string; items: string[] }[] = [
  {
    id: "code",
    label: "Code",
    title: "Clean, semantic structure",
    items: ["Clean code structure", "Semantic HTML & heading order", "Security-conscious implementation"],
  },
  {
    id: "optimize",
    label: "Optimize",
    title: "Lighter, faster pages",
    items: ["Optimised images (WebP / AVIF)", "Lazy-loaded media & fonts", "Core Web Vitals considerations"],
  },
  {
    id: "test",
    label: "Test",
    title: "Checked before it ships",
    items: ["Responsive & cross-browser QA", "Accessibility checks", "Forms & error states"],
  },
  {
    id: "launch",
    label: "Launch",
    title: "Reliable deployment",
    items: ["Technical SEO foundations", "Metadata, sitemap & canonicals", "Controlled, reliable deployment"],
  },
];

export type WdProcessStage = {
  index: string;
  title: string;
  description: string;
  outputs: string[];
};

export const WD_PROCESS: WdProcessStage[] = [
  {
    index: "01",
    title: "Discovery & Planning",
    description: "Understand requirements, business objectives and target users before anything is designed.",
    outputs: ["Goals & scope", "Users & content", "Integrations list"],
  },
  {
    index: "02",
    title: "Structure & Design",
    description: "Plan page architecture, user journeys and the visual direction of the interface.",
    outputs: ["Sitemap", "User journeys", "Visual direction"],
  },
  {
    index: "03",
    title: "Development",
    description: "Build responsive interfaces, functionality and integrations in visible weekly increments.",
    outputs: ["Responsive UI", "Functionality", "Integrations"],
  },
  {
    index: "04",
    title: "Testing & Optimization",
    description: "Test usability, performance, responsiveness and functionality across devices and browsers.",
    outputs: ["Cross-device QA", "Performance pass", "Accessibility pass"],
  },
  {
    index: "05",
    title: "Launch & Handover",
    description: "Deploy the website and provide the agreed handover documentation, followed by a 30-day hypercare window.",
    outputs: ["Deployment", "Handover docs", "30-day hypercare"],
  },
];

export const WHY_NOVAROX_WD: { title: string; body: string }[] = [
  {
    title: "Business-focused development",
    body: "Every page and feature starts from what your business needs the website to achieve.",
  },
  {
    title: "User-centered interfaces",
    body: "Clear hierarchy, readable typography and obvious next steps for your visitors.",
  },
  {
    title: "Responsive implementation",
    body: "Mobile, tablet and desktop layouts are built and tested — not left to chance.",
  },
  {
    title: "Maintainable code",
    body: "Component-based, documented code that your team or ours can extend later.",
  },
  {
    title: "Technical SEO foundations",
    body: "Semantic markup, metadata, sitemaps and clean URLs are part of the build.",
  },
  {
    title: "Performance-conscious development",
    body: "Optimised images, lean JavaScript and attention to Core Web Vitals.",
  },
  {
    title: "Clear communication & planning",
    body: "Written scope before work starts, weekly progress you can see and one team across design and development.",
  },
];

export type WdFaq = { question: string; answer: string };

export const WD_FAQS: WdFaq[] = [
  {
    question: "What does a web development company do?",
    answer:
      "A web development company plans, builds and launches websites and web applications. That usually covers page structure, responsive frontend development, backend functionality, content management setup, third-party integrations, testing and deployment — turning your requirements into a working site.",
  },
  {
    question: "What is the difference between web design and web development?",
    answer:
      "Web design decides how a website looks and how people move through it: layout, typography, colour and user experience. Web development turns that design into working code that runs in the browser and on the server. At NovaroX, design and development sit in the same team, so decisions don’t get lost in handoffs.",
  },
  {
    question: "How much does website development cost?",
    answer:
      "There is no single price, because cost depends on your requirements, scope, design complexity, number of page templates, custom functionality and the integrations involved. A focused landing page and a custom web application are very different projects. After an initial discovery conversation, we share a written scope with a clear cost breakdown before any work begins.",
  },
  {
    question: "How long does it take to develop a website?",
    answer:
      "Timelines depend on scope, complexity, integrations and how quickly content and feedback are ready. Rather than quoting a generic number, we agree a realistic schedule during discovery and then work in weekly increments so you can see progress throughout the build.",
  },
  {
    question: "What is custom website development?",
    answer:
      "Custom website development means building your website around your brand, content and functional requirements instead of adapting your business to a pre-made template. It gives you more control over structure, design, performance and how the site can grow later.",
  },
  {
    question: "What is the difference between a website and a web application?",
    answer:
      "A website mainly presents information — who you are, what you offer and how to get in touch. A web application is interactive software that runs in the browser: people sign in, submit data, manage records or complete tasks. Many projects sit in between, such as a business website with a client portal.",
  },
  {
    question: "Will my website work on mobile phones and tablets?",
    answer:
      "Yes. We develop mobile-first and responsive by default, so layouts, typography, images and navigation adapt to phones, tablets and desktop screens. Key pages and forms are tested across screen sizes and modern browsers before launch.",
  },
  {
    question: "Which technologies are used for web development?",
    answer:
      "It depends on the project. Our own work centres on Next.js and React with TypeScript, Tailwind CSS and semantic HTML, along with CMS setup and REST/JSON API integrations. We recommend a stack during discovery based on your requirements, content needs and who will maintain the site.",
  },
  {
    question: "Can you redesign or improve my existing website?",
    answer:
      "Yes. We often improve existing platforms rather than replace them — updating design, structure, mobile responsiveness, performance and technical SEO foundations. If a rebuild is genuinely the better option, we’ll explain why before recommending it.",
  },
  {
    question: "Will my website be SEO-friendly?",
    answer:
      "We build technical SEO foundations into every project: semantic HTML, a logical heading structure, unique titles and descriptions, optimised images, clean URLs, canonical tags and a sitemap. These help search engines understand your site, but rankings also depend on content, competition and ongoing SEO work — so no one can honestly guarantee positions.",
  },
  {
    question: "Can my website integrate with third-party APIs and services?",
    answer:
      "Yes, where the service provides an API or integration. We work with tools such as your CMS, CRM platforms like HubSpot and analytics like GA4, as well as other documented REST/JSON APIs. We confirm each integration’s feasibility during discovery.",
  },
  {
    question: "Do you provide website maintenance and support?",
    answer:
      "Yes. Every launch includes a 30-day hypercare window and documented handover. After that, an optional support retainer is available for monitoring, maintenance, updates and further improvements.",
  },
  {
    question: "Do you develop websites for international clients?",
    answer:
      "Yes. NovaroX is based in Lahore, Pakistan, and works with businesses across Pakistan as well as international clients, including in the US, UK, UAE, Saudi Arabia, Canada, Australia and Europe. Collaboration happens remotely through scheduled calls, shared documents and regular updates.",
  },
  {
    question: "Can I request changes after the website is launched?",
    answer:
      "Yes. Adjustments during the 30-day hypercare window are handled as part of launch support. New features or larger changes after that can be scoped as a follow-on project or covered by an optional support retainer.",
  },
  {
    question: "What information do you need to start a website project?",
    answer:
      "A short overview of your business, your goals for the website, your target audience, your current website (if any), the pages or features you need, any tools it should connect to and your preferred timeframe. Examples of websites you like help too. Anything that’s unclear, we work out together during discovery.",
  },
  {
    question: "Can I manage my website content myself?",
    answer:
      "Yes, if your project needs it. We can set up a content management system (CMS) so your team can update text, images and pages without touching code, and we include guidance as part of the handover.",
  },
];
