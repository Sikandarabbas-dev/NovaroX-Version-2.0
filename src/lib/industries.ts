// Content for /industries.
//
// Source-of-truth notes (what the copy below is allowed to claim):
// - Verified: the six services and their pages (content.ts SERVICES); Lahore base and remote
//   work with clients in the US, UK, UAE, Saudi Arabia, Canada, Australia and Europe (faqs.ts);
//   the 15-minute discovery call and weekly increments (faqs.ts, content.ts PROCESS); the client
//   logos supplied by NovaroX (content.ts CLIENT_LOGOS); VOPLET's website as a NovaroX build
//   (web-development.ts).
// - Not claimed: project details, results, figures, testimonials, partnerships or offices
//   outside Lahore. The "Experience" section only groups existing client logos by sector.
//
// Keyword map (Google autocomplete with gl=pk and gl=us — identical suggestions for both — plus
// a review of competitor "industries" pages. No paid tool was available, so no search volume,
// keyword difficulty or CPC is claimed anywhere):
// - Primary: "digital solutions for business(es)" / "industry-specific digital solutions" →
//   title, H1, intro, section 2 label.
// - Secondary: "digital solutions for healthcare", "digital transformation services",
//   "digital transformation for small businesses", "technology / IT solutions for
//   retail, hospitality, real estate" → sections 2–4, FAQ.
// - Industry long-tail: "digital marketing for healthcare providers", "website design for real
//   estate", "digital marketing for educational institutions", "digital marketing for
//   restaurants", "restaurant website development", "digital marketing for manufacturing
//   companies", "digital marketing for travel and tourism", "hospitality digital marketing",
//   "digital marketing for fashion brands", "AI solutions for healthcare / manufacturing / real
//   estate" → industry cards (natural phrasing, one mention each).
// - Pakistan: "digital solutions Pakistan", "digital services in Pakistan", "digital
//   transformation in Pakistan" (informational), "digital marketing agency for doctors in
//   Pakistan", "real estate marketing agency in Pakistan" → hero note, FAQ.
// - International: "digital transformation services UAE / Dubai / Saudi Arabia / USA" → FAQ.
// - Not targeted (owned by service pages, avoids cannibalisation): "digital marketing agency in
//   Pakistan", "web development company", "ecommerce development", "AI automation", "graphic
//   design services", "AI business solutions". Cities other than Lahore (no office).

export type ServiceKey = "dm" | "wd" | "ec" | "aia" | "gd" | "abs";

export const SERVICE_LINKS: Record<ServiceKey, { label: string; short: string; href: string; applied: string }> = {
  dm: {
    label: "Digital Marketing",
    short: "Marketing",
    href: "/services/digital-marketing",
    applied:
      "Search, social and paid campaigns shaped by how your customers decide — patients compare clinics, students compare programmes, buyers compare products.",
  },
  wd: {
    label: "Web Development",
    short: "Websites",
    href: "/services/web-development",
    applied:
      "Websites and portals structured around the information your customers need before they get in touch, and fast on the phones they use.",
  },
  ec: {
    label: "E-Commerce Development",
    short: "E-commerce",
    href: "/services/ecommerce-development",
    applied:
      "Online stores and ordering for businesses that sell products or menus directly — catalogue, checkout and the order flow behind them.",
  },
  aia: {
    label: "AI Automation",
    short: "Automation",
    href: "/services/ai-automation",
    applied:
      "Automated follow-ups, routing and routine replies for teams that handle a steady stream of inquiries, bookings or orders.",
  },
  gd: {
    label: "Graphic Designing",
    short: "Design",
    href: "/services/graphic-designing",
    applied:
      "Brand identity and campaign creative that keep a clinic, campus or label recognisable on every channel it appears on.",
  },
  abs: {
    label: "AI Business Solutions",
    short: "AI solutions",
    href: "/services/ai-business-solutions",
    applied:
      "AI applications that search documents, analyse data and support decisions — useful wherever information piles up faster than people can read it.",
  },
};

export const SERVICE_ORDER: ServiceKey[] = ["dm", "wd", "ec", "aia", "gd", "abs"];

export type IndustryProfile = {
  id: string;
  name: string;
  image: string;
  alt: string;
  shape: "wide" | "tall";
  summary: string;
  opportunities: string[];
  services: ServiceKey[];
};

const img = (file: string) => `/images/industries/${file}.webp`;

export const INDUSTRY_PROFILES: IndustryProfile[] = [
  {
    id: "retail",
    name: "E-Commerce, Retail & Fashion",
    image: img("clothing-store-interior-racks"),
    alt: "Clothing store interior with shirts on rails and folded stock on display tables",
    shape: "wide",
    summary:
      "Online stores, product content and campaigns for fashion labels and retailers selling online, in store, or both.",
    opportunities: ["Product pages that sell on mobile", "Seasonal and sale campaigns", "Order updates without manual work"],
    services: ["ec", "dm", "gd"],
  },
  {
    id: "healthcare",
    name: "Healthcare & Wellness",
    image: img("doctor-talking-with-patient-clinic"),
    alt: "Smiling doctor in a white coat holding patient notes in a clinic",
    shape: "tall",
    summary:
      "Clear, trustworthy websites and patient communication for hospitals, clinics, labs and wellness practices.",
    opportunities: ["Simple appointment requests", "Doctor and service pages patients can find", "Faster answers to routine questions"],
    services: ["wd", "dm", "aia"],
  },
  {
    id: "education",
    name: "Education & E-Learning",
    image: img("university-lecture-hall-students"),
    alt: "Students seated in a university lecture hall facing a projection screen",
    shape: "tall",
    summary:
      "Admissions-ready websites, programme pages and outreach for schools, colleges, universities and training institutes.",
    opportunities: ["Programme and admissions pages", "Inquiry follow-up during intake", "Learning content for online students"],
    services: ["wd", "dm", "gd"],
  },
  {
    id: "real-estate",
    name: "Real Estate & Property",
    image: img("modern-residential-building-facade"),
    alt: "Modern residential building with large windows photographed against a blue sky",
    shape: "tall",
    summary:
      "Project websites, listings and lead handling for developers, agencies and property consultants.",
    opportunities: ["Project and listing pages", "Leads routed to the right agent", "Launch campaigns"],
    services: ["wd", "dm", "aia"],
  },
  {
    id: "food",
    name: "Food & Restaurants",
    image: img("chef-preparing-food-restaurant-kitchen"),
    alt: "Chef preparing ingredients at a counter in a restaurant kitchen",
    shape: "tall",
    summary:
      "Menus, online ordering and local visibility for restaurants, cafés, caterers and food brands.",
    opportunities: ["Online menus and ordering", "Being found in local search and maps", "Social content for new dishes and offers"],
    services: ["ec", "dm", "gd"],
  },
  {
    id: "finance",
    name: "Finance & Professional Services",
    image: img("advisor-meeting-client-office"),
    alt: "Advisor at a laptop in a brick-walled office during a client meeting",
    shape: "tall",
    summary:
      "Credible websites and clear communication for consultancies, accounting and legal firms, and financial service providers.",
    opportunities: ["Complex services explained simply", "Consultation requests", "Document-heavy work made searchable"],
    services: ["wd", "gd", "abs"],
  },
  {
    id: "technology",
    name: "Technology & SaaS",
    image: img("product-team-working-open-office"),
    alt: "Product team talking around desks with monitors in an open-plan office",
    shape: "wide",
    summary:
      "Product websites, launch campaigns and AI features for software companies and startups.",
    opportunities: ["Product and pricing pages", "Demo and trial sign-ups", "AI features inside your product"],
    services: ["wd", "dm", "abs"],
  },
  {
    id: "manufacturing",
    name: "Manufacturing & Industrial",
    image: img("workers-on-factory-production-line"),
    alt: "Workers in uniforms and hairnets along a factory production line",
    shape: "wide",
    summary:
      "B2B websites, product catalogues and internal tools for manufacturers, exporters and industrial estates.",
    opportunities: ["Digital catalogues for trade buyers", "Export inquiries from abroad", "Reports from production and sales data"],
    services: ["wd", "abs", "aia"],
  },
  {
    id: "travel",
    name: "Travel & Hospitality",
    image: img("guest-at-hotel-check-in-desk"),
    alt: "Guest standing at a wooden hotel check-in desk in a bright lobby",
    shape: "wide",
    summary:
      "Booking-focused websites and campaigns for hotels, travel agencies, tour operators and airlines.",
    opportunities: ["More direct booking inquiries", "Destination and seasonal campaigns", "Instant answers to common guest questions"],
    services: ["wd", "dm", "aia"],
  },
];

export type Challenge = { title: string; copy: string; service: ServiceKey };

export const CHALLENGES: Challenge[] = [
  { title: "Low online visibility", copy: "Customers search for what you offer — and find a competitor first.", service: "dm" },
  { title: "Weak digital experiences", copy: "Slow, confusing journeys lose people before they ever call.", service: "wd" },
  { title: "Inefficient processes", copy: "Teams copy data between tools instead of serving customers.", service: "aia" },
  { title: "Limited online sales", copy: "Products that could sell online still only sell in person.", service: "ec" },
  { title: "Outdated platforms", copy: "An old website quietly undermines a business that has moved on.", service: "wd" },
  { title: "Inconsistent branding", copy: "Every channel looks like a slightly different company.", service: "gd" },
  { title: "Unused business data", copy: "The reports exist; the answers inside them don't surface.", service: "abs" },
];

// Sectors on NovaroX's existing client list (logos already shown on the home page). Only
// organisations whose sector is clear from the organisation itself are grouped here.
export const SECTOR_EXPERIENCE: { sector: string; clients: string[] }[] = [
  { sector: "Healthcare", clients: ["Indus Hospital", "Shalamar Hospital"] },
  { sector: "Education", clients: ["UET Lahore", "Descon Technical Institute"] },
  { sector: "Manufacturing & Industrial", clients: ["Sundar Industrial Estate"] },
  { sector: "Travel & Aviation", clients: ["FlyJinnah"] },
];

export const INDUSTRY_PROCESS = [
  { title: "Understand the Industry", copy: "How your customers decide, who you compete with and the rules your sector works within." },
  { title: "Identify Business Challenges", copy: "Where visibility, customer experience, process or data is holding growth back." },
  { title: "Develop the Right Strategy", copy: "A prioritised plan that combines only the services you actually need." },
  { title: "Build and Implement Solutions", copy: "Design, development and campaigns delivered in weekly increments you can see." },
  { title: "Improve and Optimize", copy: "Measured against the goals agreed at the start, then refined." },
];

export const INDUSTRY_FAQS = [
  {
    question: "Which industries does NovaroX work with?",
    answer:
      "We work with businesses in e-commerce and retail, healthcare, education, real estate, food and restaurants, finance and professional services, technology, manufacturing, and travel and hospitality. Our client list already includes hospitals, a university, a technical institute, an industrial estate and an airline. If your sector isn't listed, get in touch — visibility, customer experience and efficient operations matter everywhere.",
  },
  {
    question: "Can NovaroX provide customised digital solutions for my industry?",
    answer:
      "Yes. We don't sell one package to every sector. Each project starts with how your customers make decisions and what your team needs day to day, and the plan combines only the services that fit.",
  },
  {
    question: "What digital services are available for my industry?",
    answer:
      "Six services, used in whatever combination suits you: digital marketing, web development, e-commerce development, AI automation, graphic design and AI business solutions. Most businesses start with one or two and add more as the first results come in.",
  },
  {
    question: "Does NovaroX work with businesses in Pakistan and internationally?",
    answer:
      "Yes. NovaroX is based in Lahore and works with businesses across Pakistan and internationally, including clients in the US, UK, UAE, Saudi Arabia, Canada, Australia and Europe. Collaboration happens remotely through scheduled calls, shared documents and regular updates.",
  },
  {
    question: "What does digital transformation mean for a small business?",
    answer:
      "Usually practical steps rather than a large system: a website customers can actually use, being found online, selling or taking bookings online, and automating repetitive work. Most businesses start with the change that removes their biggest bottleneck.",
  },
  {
    question: "How do you handle industry rules and sensitive information?",
    answer:
      "We ask about the rules your sector works within from the first conversation and plan access to sensitive information accordingly. We don't give legal or regulatory advice, so where it matters we work alongside your compliance or legal team.",
  },
  {
    question: "How do I get started with NovaroX?",
    answer:
      "Send a few details about your business and goals through our contact form. We'll arrange a 15-minute discovery call, then follow up with a short proposal covering scope, timeline and investment.",
  },
];
