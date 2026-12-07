// Content for /services/ecommerce-development.
//
// Source-of-truth notes (keep claims verifiable):
// - E-commerce is a listed NovaroX service with Shopify and headless storefronts, checkout
//   flows and CRO (src/lib/content.ts SERVICES); the team includes a Web & E-commerce
//   Specialist covering "Website & Shopify Development" and "E-commerce Solutions" (team.ts).
// - Custom storefronts use the verified web stack (Next.js, React, TypeScript — this repo).
// - Integrations named elsewhere on the site: Shopify, HubSpot, GA4, your CMS (content.ts
//   FAQS); email marketing and analytics & conversion tracking (novaroxdigital.com/services).
// - Weekly increments, 30-day hypercare, documented handover and an optional support retainer
//   (content.ts PROCESS / FAQS). Lahore base + remote international clients (faqs.ts).
// Not verified, so never claimed: WooCommerce/Magento builds, named payment gateways or
// courier partners, prices, fixed timelines, client stores, results or statistics.
//
// Keyword map (research: Google autocomplete PK/US, SERP + competitor review — no paid
// keyword tool was available, so no volumes/difficulty are claimed):
// - Primary: "e-commerce development services" → title, H1, intro, Service schema.
// - Commercial variants: "e-commerce development company/agency", "e-commerce website
//   development", "online store development (services)" → meta description, hero copy, H2s.
// - Custom: "custom e-commerce development (services / company in Pakistan)" → section 3.
// - Platform: "Shopify development services/agency/company in Pakistan" → section 4, FAQ.
// - Business model: "B2B / B2C e-commerce development (services)" → section 2.
// - Pakistan: "e-commerce website development (company) in Pakistan", "e-commerce website
//   development cost in Pakistan", "e-commerce website design Pakistan" → hero note, FAQs.
// - City: "e-commerce website development in Lahore" (NovaroX is Lahore-based) → hero note,
//   FAQ. Karachi/Islamabad/Faisalabad not targeted: no office there and no evidence found.
// - International: "e-commerce development company UK/Dubai", "international e-commerce
//   development agency" → covered naturally (remote delivery), no fake local presence.
// - Informational/FAQ: cost, timeline, platform choice, payments, SEO, mobile, self-management,
//   redesign → section 12.
// Cannibalisation guard: /services/web-development targets websites & web apps; this page
// owns online-store/e-commerce intent; ongoing SEO links out to /services/digital-marketing.

export type EcSolution = {
  id: string;
  index: string;
  title: string;
  description: string;
  points: string[];
};

export const EC_SOLUTIONS: EcSolution[] = [
  {
    id: "custom",
    index: "01",
    title: "Custom E-Commerce Websites",
    description:
      "A storefront designed around your brand, products and buyers rather than a stock theme — on Shopify or as a custom-built store.",
    points: ["Brand-led design", "Tailored product pages", "Room to grow"],
  },
  {
    id: "b2c",
    index: "02",
    title: "B2C Online Stores",
    description:
      "Consumer stores that make browsing, choosing and paying feel simple on a phone — where most shoppers start.",
    points: ["Mobile-first browsing", "Clear product choice", "Short checkout"],
  },
  {
    id: "b2b",
    index: "03",
    title: "B2B E-Commerce",
    description:
      "Trade-focused ordering for wholesalers, distributors and manufacturers, with account, ordering and pricing rules scoped to how you sell.",
    points: ["Account-based buying", "Bulk & repeat orders", "Your pricing rules"],
  },
  {
    id: "catalog",
    index: "04",
    title: "Multi-Product Stores",
    description:
      "Larger catalogs organised into categories, filters and collections so shoppers can find the right product quickly.",
    points: ["Category structure", "Filters & search", "Scalable catalog"],
  },
  {
    id: "single",
    index: "05",
    title: "Single-Product Stores",
    description:
      "Focused stores for one hero product or a small range — built around the story, the proof and a fast path to checkout.",
    points: ["Product storytelling", "Focused layout", "Quick to buy"],
  },
  {
    id: "redesign",
    index: "06",
    title: "Store Redesign & Improvement",
    description:
      "For stores that already sell but feel slow, dated or hard to manage — we review what you have and improve, restructure or rebuild it.",
    points: ["UX & speed review", "Catalog clean-up", "Checkout improvements"],
  },
];

/** Section 3 — parts of a custom store, each tied to a hotspot on the product-page visual. */
export const CUSTOM_STORE_FEATURES: { id: string; title: string; copy: string }[] = [
  { id: "brand", title: "Custom storefront design", copy: "Typography, colour, imagery and layout that look like your brand — not a theme demo." },
  { id: "nav", title: "Catalog structure", copy: "Categories, collections and navigation planned around how your customers shop." },
  { id: "gallery", title: "Product detail pages", copy: "Galleries, descriptions, sizes and options laid out so buyers can decide with confidence." },
  { id: "variant", title: "Variants & options", copy: "Colours, sizes and finishes that update price, stock and imagery as shoppers choose." },
  { id: "cart", title: "Shopping cart experience", copy: "A cart that stays visible, easy to edit and clear about totals before checkout." },
  { id: "scale", title: "Scalable architecture", copy: "A structure that handles more products, pages and traffic without a rebuild." },
];

export type EcPlatform = {
  id: "shopify" | "custom";
  label: string;
  title: string;
  summary: string;
  bestFor: string[];
  considerations: string[];
  /** Layers drawn in the architecture diagram, top (shopper) to bottom (operations). */
  layers: { label: string; detail: string }[];
};

export const EC_PLATFORMS: EcPlatform[] = [
  {
    id: "shopify",
    label: "Shopify",
    title: "Shopify store development",
    summary:
      "A hosted platform: Shopify runs the servers, security updates and checkout, while we design and build the storefront, set up the catalog and configure the store around your business.",
    bestFor: ["Launching quickly on a proven platform", "Teams that want an easy admin", "Growing catalogs and standard checkout"],
    considerations: ["Monthly platform and app fees", "Customisation follows the platform's rules"],
    layers: [
      { label: "Storefront", detail: "Custom Shopify theme" },
      { label: "Commerce engine", detail: "Shopify (hosted)" },
      { label: "Checkout & payments", detail: "Shopify checkout + your gateway" },
      { label: "Admin", detail: "Shopify admin & apps" },
    ],
  },
  {
    id: "custom",
    label: "Custom / headless",
    title: "Custom e-commerce development",
    summary:
      "A storefront we build with Next.js and React, connected to a commerce back end through APIs. More control over design, speed and integrations — with more to plan and maintain.",
    bestFor: ["Unusual product or ordering logic", "Content-rich, brand-led shopping", "Deeper integrations with your systems"],
    considerations: ["Longer build and higher upfront investment", "Needs a maintenance plan"],
    layers: [
      { label: "Storefront", detail: "Next.js + React, built by NovaroX" },
      { label: "APIs", detail: "Typed data layer" },
      { label: "Commerce back end", detail: "Headless commerce or custom" },
      { label: "Your systems", detail: "CRM, analytics, email, inventory" },
    ],
  },
];

export const CATALOG_POINTS: { title: string; copy: string }[] = [
  { title: "Categories & collections", copy: "A clear hierarchy that drives navigation, filters and category pages." },
  { title: "Listings & detail pages", copy: "Consistent product data: titles, descriptions, specs and media." },
  { title: "Variations", copy: "Sizes, colours and options, each with its own SKU, price and stock." },
  { title: "Product imagery", copy: "Image guidelines, sizes and alt text set up so every product looks consistent." },
  { title: "Pricing & availability", copy: "Prices, compare-at prices and in-stock or sold-out states shown clearly." },
  { title: "Inventory & administration", copy: "Stock levels and orders managed in your store admin — we configure it and train your team." },
];

export const CHECKOUT_STEPS: { id: string; label: string; title: string; copy: string }[] = [
  { id: "cart", label: "Cart", title: "A cart shoppers trust", copy: "Item images, options, quantities and a running total — easy to change without losing anything." },
  { id: "details", label: "Details", title: "Only the details you need", copy: "Short forms, guest checkout where your platform allows it, and address fields that suit your market." },
  { id: "payment", label: "Payment", title: "Payment options for your market", copy: "We integrate the payment methods available for your platform and region — including cash on delivery if you offer it — and confirm options during discovery." },
  { id: "confirm", label: "Confirmation", title: "A clear order confirmation", copy: "An order summary on screen and by email, so customers know exactly what happens next." },
];

export const EC_SEO_POINTS: { title: string; copy: string }[] = [
  { title: "SEO-friendly product URLs", copy: "Readable, consistent paths for products and categories." },
  { title: "Product & category metadata", copy: "Unique titles and descriptions generated from your product data." },
  { title: "Product structured data", copy: "Schema.org Product markup for price, availability and images." },
  { title: "Category page structure", copy: "Crawlable categories with headings and intro copy, not just grids." },
  { title: "Image optimisation & alt text", copy: "Modern formats, correct sizes and descriptive alt text." },
  { title: "Crawlable internal linking", copy: "Breadcrumbs, related products and links search engines can follow." },
  { title: "Duplicate content handling", copy: "Canonical URLs for variants, filters and products in several categories." },
  { title: "Sitemaps & indexing", copy: "XML sitemaps and index rules so the right pages get crawled." },
  { title: "Mobile-friendly & fast", copy: "Responsive layouts and performance work that support Core Web Vitals." },
];

export const EC_INTEGRATIONS: { id: string; label: string; copy: string }[] = [
  { id: "payments", label: "Payments", copy: "The payment gateway and methods available for your platform and market." },
  { id: "shipping", label: "Shipping & delivery", copy: "Shipping zones, rates and the courier or delivery services you already use." },
  { id: "inventory", label: "Inventory", copy: "Stock kept in step between your store and the system you manage it in." },
  { id: "crm", label: "CRM", copy: "Customers and orders flowing into your CRM, such as HubSpot." },
  { id: "email", label: "Email notifications", copy: "Order, shipping and marketing emails that look like your brand." },
  { id: "analytics", label: "Analytics", copy: "GA4 and conversion tracking set up so you can see what sells." },
  { id: "orders", label: "Order management", copy: "Order statuses, fulfilment steps and notifications your team can rely on." },
];

export const EC_PROCESS: { index: string; title: string; copy: string; output: string }[] = [
  { index: "01", title: "Business Discovery & Requirements", copy: "Your products, customers, markets, margins and operations — and what the store must do on day one.", output: "Requirements & scope" },
  { index: "02", title: "Store Planning & Architecture", copy: "Platform choice, catalog structure, page map, integrations and data you'll need to migrate.", output: "Platform & sitemap" },
  { index: "03", title: "Store Design & User Experience", copy: "Storefront, category, product, cart and checkout designs reviewed with real products.", output: "Approved designs" },
  { index: "04", title: "Development & Integrations", copy: "Built in weekly increments you can see, with payments, shipping and tools connected.", output: "Working store" },
  { index: "05", title: "Testing & Optimisation", copy: "Orders, payments, devices, browsers, speed and SEO checked before anyone buys.", output: "QA sign-off" },
  { index: "06", title: "Launch & Handover", copy: "Go-live, tracking checks, team training, documentation and a 30-day hypercare window.", output: "Live store" },
];

export const WHY_NOVAROX_EC: { title: string; copy: string }[] = [
  { title: "Business-focused development", copy: "We start from your margins, operations and customers — not from a theme." },
  { title: "User-friendly shopping", copy: "Clear navigation, honest product pages and a checkout without surprises." },
  { title: "Professional implementation", copy: "Clean builds, tested orders and documented settings." },
  { title: "Responsive by default", copy: "Designed and tested on phones first, then tablet and desktop." },
  { title: "Maintainable solutions", copy: "Your team can update products and pages without calling a developer." },
  { title: "Technical attention to detail", copy: "Speed, structured data, accessibility and tracking checked before launch." },
  { title: "Clear project communication", copy: "Weekly progress you can see and plain-language decisions." },
];

export const EC_FAQS: { question: string; answer: string }[] = [
  {
    question: "What are e-commerce development services?",
    answer:
      "E-commerce development services cover everything needed to sell online: planning the store, designing the storefront, building product, cart and checkout pages, setting up payments and shipping, connecting your tools and launching. NovaroX handles this end to end, from the first requirements to handover.",
  },
  {
    question: "How much does it cost to develop an e-commerce website in Pakistan or abroad?",
    answer:
      "It depends on the platform, the number of products, custom features, integrations and how much design work is involved — a focused Shopify store and a custom-built B2B store are very different projects. We don't publish fixed prices; after a short discovery call we send a clear, itemised quote for your scope, whether you're in Pakistan or overseas.",
  },
  {
    question: "How long does it take to build an online store?",
    answer:
      "Timelines depend on scope, how ready your product data and content are, and the integrations involved. We agree a timeline once requirements are clear and build in weekly increments, so you see progress throughout rather than waiting for a single reveal.",
  },
  {
    question: "Which e-commerce platform is right for my business?",
    answer:
      "Shopify suits most businesses that want a reliable, hosted store they can manage easily. A custom or headless build suits stores with unusual product logic, heavy content or deep integrations. We recommend a platform after understanding your products, team and growth plans — and explain the trade-offs, including ongoing costs.",
  },
  {
    question: "Do you develop Shopify stores?",
    answer:
      "Yes. Shopify store development is a core part of our e-commerce work — custom theme design and development, store setup, catalog configuration, apps and integrations, and training so your team can run the store.",
  },
  {
    question: "Can you develop a custom e-commerce website?",
    answer:
      "Yes. For businesses that need more control, we build custom storefronts with Next.js and React connected to a commerce back end, designed around your brand and the way you sell.",
  },
  {
    question: "Can you integrate payment gateways into an online store?",
    answer:
      "Yes. We integrate the payment gateways and methods available for your platform and the countries you sell in, including cash on delivery where you offer it. Available providers differ by platform and market, so we confirm the right options with you during discovery.",
  },
  {
    question: "Can an e-commerce website be optimised for SEO?",
    answer:
      "Yes. We build technical SEO into the store: clean product URLs, unique metadata, Product structured data, crawlable categories, optimised images, canonical tags and XML sitemaps. Rankings also depend on content, competition and ongoing work, which our digital marketing team can support — no one can honestly guarantee positions.",
  },
  {
    question: "Will my online store work on mobile devices?",
    answer:
      "Yes. We design mobile-first and test product browsing, cart and checkout on phones, tablets and desktops before launch, because many shoppers will only ever see your mobile store.",
  },
  {
    question: "Can I manage products and orders myself?",
    answer:
      "Yes. Your store comes with an admin for products, prices, stock and orders. We set it up around your workflow, train your team and hand over documentation.",
  },
  {
    question: "Can you redesign or improve my existing online store?",
    answer:
      "Yes. We review your current store's design, speed, catalog structure, checkout and SEO, then recommend whether to improve it, restructure it or rebuild it — and explain why.",
  },
  {
    question: "Do you work with businesses outside Pakistan?",
    answer:
      "Yes. NovaroX is based in Lahore and works remotely with clients in Pakistan and internationally, with clear communication and progress updates across time zones.",
  },
];
