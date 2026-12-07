export type NavItem = {
  label: string;
  href: string;
  planned?: boolean;
};

export const NAV: NavItem[] = [
  { label: "Home", href: "#top" },
  { label: "About", href: "/about" },
  { label: "Services", href: "#services" },
  { label: "Industries", href: "/industries" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact", href: "/contact" },
];

export type Service = {
  index: string;
  slug: string;
  title: string;
  tag: string;
  image: string;
  alt: string;
  description: string;
};

export const SERVICES: Service[] = [
  {
    index: "01",
    slug: "digital-marketing",
    title: "Digital Marketing",
    tag: "Search · Paid · Lifecycle",
    image: "/images/services/digital-marketing.jpg",
    alt: "Laptop on a desk displaying a live marketing analytics dashboard",
    description:
      "Search, paid social and lifecycle programs built around your revenue model — measured against pipeline, not impressions.",
  },
  {
    index: "02",
    slug: "web-development",
    title: "Web Development",
    tag: "Next.js · CMS · CRO",
    image: "/images/services/web-development.jpg",
    alt: "Close-up of a code editor with a dark theme and syntax highlighting",
    description:
      "Accessible, fast Next.js builds that turn positioning into a brand experience and traffic into qualified pipeline.",
  },
  {
    index: "03",
    slug: "ecommerce-development",
    title: "E-Commerce Development",
    tag: "Headless · Shopify · CRO",
    image: "/images/services/ecommerce-development.jpg",
    alt: "Retail staff serving a customer at a store counter with a tablet",
    description:
      "Headless storefronts and checkout flows engineered for average order value, repeat purchase and operational calm.",
  },
  {
    index: "04",
    slug: "ai-automation",
    title: "AI Automation",
    tag: "Workflows · Agents · Ops",
    image: "/images/services/ai-automation.jpg",
    alt: "Dark analytics screen showing live data distributions and performance curves",
    description:
      "We map the manual work and remove it — connected workflows, internal tools and agents with human review.",
  },
  {
    index: "05",
    slug: "graphic-designing",
    title: "Graphic Designing",
    tag: "Identity · Campaign · Motion",
    image: "/images/services/graphic-design.jpg",
    alt: "Designer tablet showing colour swatches, lettering and a logo mark",
    description:
      "Identity systems, campaign creative and motion that hold together across every touchpoint and channel.",
  },
  {
    index: "06",
    slug: "ai-business-solutions",
    title: "AI Business Solutions",
    tag: "Data · Assistants · Governance",
    image: "/images/services/ai-business-solutions.jpg",
    alt: "Friendly humanoid service robot in a warm modern interior",
    description:
      "Assistants, forecasting and decision tools built on your data — with governance and evaluation from day one.",
  },
];

export type ClientLogo = {
  name: string;
  logo: string;
};

// Provided as-is by the client. White backgrounds removed, artwork untouched. Always display in
// original colours: never apply CSS filters (invert, brightness, grayscale) or tints to these.
export const CLIENT_LOGOS: ClientLogo[] = [
  { name: "Sundar Industrial Estate", logo: "/brand/clients/transparent/sundar-industrial-estate.png" },
  { name: "Indus Hospital", logo: "/brand/clients/transparent/indus-hospital.png" },
  { name: "IDAP", logo: "/brand/clients/transparent/idap.png" },
  { name: "Shalamar Hospital", logo: "/brand/clients/transparent/shalamar-hospital.png" },
  { name: "UET Lahore", logo: "/brand/clients/transparent/uet-lahore.png" },
  { name: "Descon Technical Institute", logo: "/brand/clients/transparent/descon-technical-institute.png" },
  { name: "FlyJinnah", logo: "/brand/clients/transparent/flyjinnah.png" },
  { name: "COLÀBS", logo: "/brand/clients/transparent/colabs.png" },
  { name: "Alpha Solutions", logo: "/brand/clients/transparent/alpha-solutions.png" },
  { name: "HN", logo: "/brand/clients/transparent/hn.png" },
  { name: "Founders Syndicate", logo: "/brand/clients/transparent/founders-syndicate.png" },
  { name: "VOPLET", logo: "/brand/clients/transparent/voplet.png" },
];

export type Industry = {
  name: string;
  glyph: "commerce" | "health" | "estate" | "education" | "finance" | "technology" | "professional";
  summary: string;
  signals: string[];
  firstMove: string;
};

export const INDUSTRIES: Industry[] = [
  {
    name: "E-Commerce & Retail",
    glyph: "commerce",
    summary:
      "Catalog systems, conversion programs and lifecycle automation built around repeat purchase.",
    signals: ["Repeat purchase", "Catalog scale", "Checkout speed"],
    firstMove: "Instrument the funnel before touching creative.",
  },
  {
    name: "Healthcare",
    glyph: "health",
    summary:
      "Compliant patient journeys, booking flows and content that earns trust at every step.",
    signals: ["Patient trust", "Booking flow", "Compliance"],
    firstMove: "Map the patient path and the evidence they need.",
  },
  {
    name: "Real Estate",
    glyph: "estate",
    summary:
      "Listing experiences, lead routing and CRM automation that keep sales teams moving.",
    signals: ["Listing depth", "Lead routing", "Local intent"],
    firstMove: "Connect listings to the CRM before scaling spend.",
  },
  {
    name: "Education",
    glyph: "education",
    summary:
      "Enrollment funnels, learning platforms and communication that scales with cohorts.",
    signals: ["Enrollment cycle", "Cohort comms", "Campus trust"],
    firstMove: "Clarify the enrollment journey across every channel.",
  },
  {
    name: "Finance",
    glyph: "finance",
    summary:
      "Secure, accessible product surfaces for regulated financial services and fintech.",
    signals: ["Regulation", "Security", "Clarity"],
    firstMove: "Audit compliance and accessibility before design.",
  },
  {
    name: "Technology",
    glyph: "technology",
    summary:
      "Positioning, documentation and product marketing built for technical buyers.",
    signals: ["Technical buyers", "Product story", "Docs"],
    firstMove: "Sharpen the positioning for the people who evaluate.",
  },
  {
    name: "Professional Services",
    glyph: "professional",
    summary:
      "Authority-driven websites and pipelines for consultancies, agencies and firms.",
    signals: ["Authority", "Referral flow", "Proposal speed"],
    firstMove: "Turn expertise into a clear, credible web presence.",
  },
];

export type ProcessStep = {
  index: string;
  title: string;
  description: string;
  deliverables: string[];
  icon: "search" | "compass" | "pen" | "code" | "rocket" | "trend";
};

export const PROCESS: ProcessStep[] = [
  {
    index: "01",
    title: "Discover",
    description:
      "Stakeholder interviews and analytics reviews that show clearly where growth is leaking.",
    deliverables: ["Growth audit", "Interviews", "Opportunity map"],
    icon: "search",
  },
  {
    index: "02",
    title: "Strategize",
    description:
      "A positioning and channel plan with clear priorities, named owners and agreed success measures.",
    deliverables: ["Positioning", "Roadmap", "KPI model"],
    icon: "compass",
  },
  {
    index: "03",
    title: "Design",
    description:
      "Interface direction, a design system and prototypes tested with real content before build.",
    deliverables: ["Art direction", "Design system", "Prototype"],
    icon: "pen",
  },
  {
    index: "04",
    title: "Develop",
    description:
      "Development in weekly increments, with visible progress and working software at each step.",
    deliverables: ["Next.js build", "CMS setup", "QA"],
    icon: "code",
  },
  {
    index: "05",
    title: "Launch",
    description:
      "A tracked go-live with handover documentation and a 30-day hypercare window.",
    deliverables: ["Analytics", "Training", "Handover"],
    icon: "rocket",
  },
  {
    index: "06",
    title: "Optimize",
    description:
      "Monthly experiments across acquisition, activation and retention, reported in plain language.",
    deliverables: ["A/B program", "Reporting", "Roadmap refresh"],
    icon: "trend",
  },
];

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  initials: string;
  sample: boolean;
};

// Editable sample slots — replace with client-approved quotes before launch.
export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Editable sample testimonial. Replace this slot with a client-approved quote from a growth strategy engagement before launch.",
    name: "Client name",
    role: "Role, Company",
    initials: "CN",
    sample: true,
  },
  {
    quote:
      "Editable sample testimonial. Replace this slot with a client-approved quote from a web design and build engagement before launch.",
    name: "Client name",
    role: "Role, Company",
    initials: "CN",
    sample: true,
  },
  {
    quote:
      "Editable sample testimonial. Replace this slot with a client-approved quote from an AI automation engagement before launch.",
    name: "Client name",
    role: "Role, Company",
    initials: "CN",
    sample: true,
  },
  {
    quote:
      "Editable sample testimonial. Replace this slot with a client-approved quote from a brand identity engagement before launch.",
    name: "Client name",
    role: "Role, Company",
    initials: "CN",
    sample: true,
  },
  {
    quote:
      "Editable sample testimonial. Replace this slot with a client-approved quote from an e-commerce storefront engagement before launch.",
    name: "Client name",
    role: "Role, Company",
    initials: "CN",
    sample: true,
  },
  {
    quote:
      "Editable sample testimonial. Replace this slot with a client-approved quote from a product design engagement before launch.",
    name: "Client name",
    role: "Role, Company",
    initials: "CN",
    sample: true,
  },
  {
    quote:
      "Editable sample testimonial. Replace this slot with a client-approved quote from an SEO and content programme before launch.",
    name: "Client name",
    role: "Role, Company",
    initials: "CN",
    sample: true,
  },
  {
    quote:
      "Editable sample testimonial. Replace this slot with a client-approved quote from a fractional technology partnership before launch.",
    name: "Client name",
    role: "Role, Company",
    initials: "CN",
    sample: true,
  },
];

export type Plan = {
  name: string;
  description: string;
  price: string;
  priceNote: string;
  features: string[];
  services: string[];
  cta: string;
  featured?: boolean;
};

export const PLANS: Plan[] = [
  {
    name: "Starter",
    description: "For focused launches and first digital footprints.",
    price: "$150",
    priceNote: "per month",
    features: [
      "One discipline in focus",
      "4–6 week sprint",
      "Design and build included",
      "Analytics and tracking setup",
      "Two revision rounds",
    ],
    services: ["Strategy workshop", "Landing page or campaign", "Handover session"],
    cta: "Request a quote",
  },
  {
    name: "Growth",
    description: "For teams ready to compound across channels.",
    price: "$250",
    priceNote: "per month",
    features: [
      "Two disciplines in parallel",
      "Quarterly growth roadmap",
      "CRO and lifecycle programs",
      "AI automation pilot",
      "Monthly performance reporting",
      "Dedicated engagement lead",
    ],
    services: ["Marketing", "Web build", "AI automation"],
    cta: "Book a scoping call",
    featured: true,
  },
  {
    name: "Premium",
    description: "For complex estates, compliance and scale.",
    price: "$350",
    priceNote: "per month",
    features: [
      "Multi-workstream programme",
      "Dedicated cross-functional squad",
      "Custom AI systems and integrations",
      "Security and governance review",
      "SLA-backed support retainer",
      "Executive reporting cadence",
    ],
    services: ["All six disciplines", "Architecture", "Governance"],
    cta: "Talk to us",
  },
];

export type Faq =    {
  question: string;
  answer: string;
};

export const FAQS: Faq[] = [
  {
    question: "How quickly can we start?",
    answer:
      "Most engagements begin within one to two weeks of a signed scope. Discovery can start sooner if you have an audit or strategy sprint in mind.",
  },
  {
    question: "How long does a typical engagement run?",
    answer:
      "Focused builds usually run four to eight weeks. Ongoing marketing, CRO and AI programmes are quarterly and reviewed together at the end of each cycle.",
  },
  {
    question: "Do you work with our existing team and tools?",
    answer:
      "Yes. We plug into your stack — Shopify, HubSpot, GA4, your CMS and your design system — and document everything so your team can own it.",
  },
  {
    question: "How do you measure success?",
    answer:
      "We agree on the metrics before work starts: pipeline, qualified traffic, conversion rate, retention or hours saved. Reporting ties back to those numbers, not vanity metrics.",
  },
  {
    question: "What happens after launch?",
    answer:
      "You get a 30-day hypercare window, a documented handover and an optional support retainer for monitoring, maintenance and the next round of experiments.",
  },
  {
    question: "Can you handle both marketing and development?",
    answer:
      "That is the point. Strategy, design, engineering and AI sit in one team, so campaigns and product ship together instead of through handoffs.",
  },
];
