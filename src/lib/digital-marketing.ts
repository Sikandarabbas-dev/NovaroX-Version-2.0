export type DmServiceCard = {
  index: string;
  slug: string;
  anchorId: string;
  href: string;
  futureRoute: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
};

export type PerformanceChannelTab = {
  id: "all" | "search" | "social" | "video";
  label: string;
  focus: string;
  funnelStages: [
    { label: string; widthPct: number; ratio: string },
    { label: string; widthPct: number; ratio: string },
    { label: string; widthPct: number; ratio: string },
    { label: string; widthPct: number; ratio: string },
  ];
  curvePoints: string;
  areaPoints: string;
  highlightX: number;
  highlightY: number;
  campaignTracks: {
    name: string;
    phase: string;
    progress: number;
  }[];
};

export type PaidPlatform = {
  id: "meta-ads" | "google-ads" | "tiktok-ads";
  index: string;
  name: string;
  shortLabel: string;
  eyebrow: string;
  headline: string;
  summary: string;
  capabilities: string[];
  bestFor: string;
  futureRoute: string;
};

export type SeoStep = {
  id: "technical" | "intent" | "content" | "reach";
  index: string;
  label: string;
  title: string;
  description: string;
  checks: string[];
};

export type DmProcessStep = {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
};

export type DmFaq = {
  question: string;
  answer: string;
};

export const DM_SERVICES: DmServiceCard[] = [
  {
    index: "01",
    slug: "performance-marketing",
    anchorId: "performance-marketing",
    href: "#performance-marketing",
    futureRoute: "/services/performance-marketing",
    title: "Performance Marketing",
    subtitle: "Full-funnel paid acquisition",
    description:
      "Strategic paid campaigns, audience targeting, conversion tracking and continuous optimization focused on measurable business objectives.",
    tags: ["Paid Media", "Tracking", "CRO Alignment"],
  },
  {
    index: "02",
    slug: "meta-ads",
    anchorId: "meta-ads",
    href: "#meta-ads",
    futureRoute: "/services/meta-ads",
    title: "Meta Ads",
    subtitle: "Facebook & Instagram",
    description:
      "Facebook and Instagram advertising strategies designed to reach relevant audiences and support business growth.",
    tags: ["Audience Testing", "Creative Iteration", "Retargeting"],
  },
  {
    index: "03",
    slug: "google-ads",
    anchorId: "google-ads",
    href: "#google-ads",
    futureRoute: "/services/google-ads",
    title: "Google Ads",
    subtitle: "Search, Shopping & PPC",
    description:
      "Google search and other relevant paid advertising campaigns designed around customer intent and business objectives.",
    tags: ["Search Intent", "PPC Structure", "Conversion Data"],
  },
  {
    index: "04",
    slug: "tiktok-ads",
    anchorId: "tiktok-ads",
    href: "#tiktok-ads",
    futureRoute: "/services/tiktok-ads",
    title: "TikTok Ads",
    subtitle: "Short-form video paid media",
    description:
      "Short-form video advertising strategies that help brands reach audiences through creative and relevant paid campaigns.",
    tags: ["Hook Testing", "In-Feed Video", "Spark Formats"],
  },
  {
    index: "05",
    slug: "seo",
    anchorId: "seo",
    href: "#seo",
    futureRoute: "/services/seo",
    title: "SEO",
    subtitle: "Technical, local & global",
    description:
      "Search engine optimization covering keyword research, technical SEO, on-page optimization and organic visibility.",
    tags: ["Technical Audits", "On-Page SEO", "Global & Local"],
  },
  {
    index: "06",
    slug: "social-media-marketing",
    anchorId: "social-media-marketing",
    href: "#social-media",
    futureRoute: "/services/social-media-marketing",
    title: "Social Media Marketing",
    subtitle: "Strategy & brand presence",
    description:
      "Social media strategy, content planning, creative direction and audience engagement.",
    tags: ["Content Systems", "Editorial Voice", "Community"],
  },
];

export const PERFORMANCE_PILLARS: { title: string; detail: string }[] = [
  {
    title: "Audience Research & Segmentation",
    detail:
      "We map buyer pain points, search intent and demographic signals into clean audience tiers so budget goes toward high-fit prospects rather than broad waste.",
  },
  {
    title: "Campaign Structure & Creative Testing",
    detail:
      "Disciplined account architecture paired with structured ad creative testing across hooks, formats and messaging angles to identify what resonates.",
  },
  {
    title: "Conversion Tracking & Landing Page Alignment",
    detail:
      "Server-side and pixel event hygiene verified end to end, matched with fast, clear landing pages that carry the exact promise of every ad.",
  },
  {
    title: "Performance Measurement & Continuous Optimization",
    detail:
      "Weekly bid, placement and creative reviews tied directly to qualified leads, pipeline contribution and cost efficiency — never vanity clicks.",
  },
];

export const PERFORMANCE_TABS: PerformanceChannelTab[] = [
  {
    id: "all",
    label: "Blended System",
    focus: "Cross-channel attribution & budget pacing",
    funnelStages: [
      { label: "Qualified Reach", widthPct: 100, ratio: "Stage 01" },
      { label: "Engaged Sessions", widthPct: 72, ratio: "Stage 02" },
      { label: "High-Intent Actions", widthPct: 44, ratio: "Stage 03" },
      { label: "Tracked Conversions", widthPct: 26, ratio: "Stage 04" },
    ],
    curvePoints: "18,136 82,124 146,112 210,88 274,76 338,52 402,38 462,24",
    areaPoints: "18,136 82,124 146,112 210,88 274,76 338,52 402,38 462,24 462,155 18,155",
    highlightX: 338,
    highlightY: 52,
    campaignTracks: [
      { name: "Search Intent Capture", phase: "Active pacing", progress: 86 },
      { name: "Paid Social Prospecting", phase: "Creative split", progress: 74 },
      { name: "Retargeting Sequence", phase: "Conversion focus", progress: 91 },
    ],
  },
  {
    id: "search",
    label: "Paid Search",
    focus: "Exact & phrase-match intent capture",
    funnelStages: [
      { label: "Commercial Queries", widthPct: 100, ratio: "Stage 01" },
      { label: "Ad Relevance Clicks", widthPct: 78, ratio: "Stage 02" },
      { label: "Landing Page Reads", widthPct: 54, ratio: "Stage 03" },
      { label: "Form & Call Leads", widthPct: 32, ratio: "Stage 04" },
    ],
    curvePoints: "18,140 82,118 146,104 210,94 274,66 338,58 402,34 462,28",
    areaPoints: "18,140 82,118 146,104 210,94 274,66 338,58 402,34 462,28 462,155 18,155",
    highlightX: 274,
    highlightY: 66,
    campaignTracks: [
      { name: "Core Service Keywords", phase: "Negative sculpting", progress: 92 },
      { name: "Geographic Modifiers", phase: "Local + Global", progress: 81 },
      { name: "Landing Page Match", phase: "A/B headline", progress: 79 },
    ],
  },
  {
    id: "social",
    label: "Paid Social",
    focus: "Audience segmentation & retargeting",
    funnelStages: [
      { label: "Segmented Feeds", widthPct: 100, ratio: "Stage 01" },
      { label: "Creative Hook Holds", widthPct: 68, ratio: "Stage 02" },
      { label: "Site & Offer Visits", widthPct: 41, ratio: "Stage 03" },
      { label: "Retargeted Leads", widthPct: 24, ratio: "Stage 04" },
    ],
    curvePoints: "18,132 82,128 146,96 210,102 274,72 338,48 402,42 462,22",
    areaPoints: "18,132 82,128 146,96 210,102 274,72 338,48 402,42 462,22 462,155 18,155",
    highlightX: 402,
    highlightY: 42,
    campaignTracks: [
      { name: "Meta Prospecting Matrix", phase: "3 creative angles", progress: 84 },
      { name: "Dynamic Remarketing", phase: "Window 14d", progress: 88 },
      { name: "Lead Form vs Web Flow", phase: "Quality check", progress: 69 },
    ],
  },
  {
    id: "video",
    label: "Short-Form Video",
    focus: "Creative velocity & thumb-stop testing",
    funnelStages: [
      { label: "Video Impressions", widthPct: 100, ratio: "Stage 01" },
      { label: "3-Second Retention", widthPct: 64, ratio: "Stage 02" },
      { label: "Profile & Link Taps", widthPct: 38, ratio: "Stage 03" },
      { label: "Attributed Actions", widthPct: 21, ratio: "Stage 04" },
    ],
    curvePoints: "18,142 82,130 146,118 210,82 274,64 338,44 402,30 462,19",
    areaPoints: "18,142 82,130 146,118 210,82 274,64 338,44 402,30 462,19 462,155 18,155",
    highlightX: 210,
    highlightY: 82,
    campaignTracks: [
      { name: "Opening Hook Variants", phase: "First 2s test", progress: 89 },
      { name: "Native Story & Reel Cuts", phase: "9:16 native", progress: 77 },
      { name: "Creator / Spark Amplification", phase: "Scaling top cut", progress: 72 },
    ],
  },
];

export const PAID_PLATFORMS: PaidPlatform[] = [
  {
    id: "meta-ads",
    index: "01",
    name: "Meta Ads",
    shortLabel: "Meta Ads",
    eyebrow: "Meta Ads Agency · Facebook & Instagram",
    headline: "Facebook & Instagram advertising built for structured discovery and conversion.",
    summary:
      "Our Facebook ads management and Instagram advertising services pair disciplined campaign objectives with continuous creative testing — turning feed and Stories attention into tracked leads and sales.",
    capabilities: [
      "Full-funnel Facebook advertising and Instagram placements tailored by objective",
      "Interest, lookalike and first-party audience targeting without overlapping ad sets",
      "Systematic creative testing across static, carousel and short-form Reels",
      "Dynamic retargeting sequences for site visitors and engaged prospects",
      "Pixel and Conversions API (CAPI) verification for clean attribution",
    ],
    bestFor: "Brand discovery, e-commerce catalogs, lead generation and high-frequency retargeting.",
    futureRoute: "/services/meta-ads",
  },
  {
    id: "google-ads",
    index: "02",
    name: "Google Ads",
    shortLabel: "Google Ads",
    eyebrow: "Google Ads Agency · Paid Search & PPC",
    headline: "Capture high-intent demand the moment buyers search for your solution.",
    summary:
      "As a dedicated Google Ads agency, our Google Ads management services and PPC management focus on commercial search intent, disciplined keyword architecture and high-relevance ad copy.",
    capabilities: [
      "Google Search Ads structured by tightly themed keyword and intent groups",
      "Search intent filtering and ongoing negative keyword sculpting",
      "Responsive search ad copy testing aligned directly to landing page messaging",
      "Google Shopping, Display remarketing and YouTube formats where appropriate",
      "Granular conversion tracking across form submissions, calls and checkouts",
    ],
    bestFor: "High-intent B2B inquiries, local service demand in Pakistan and international buyer searches.",
    futureRoute: "/services/google-ads",
  },
  {
    id: "tiktok-ads",
    index: "03",
    name: "TikTok Ads",
    shortLabel: "TikTok Ads",
    eyebrow: "TikTok Ads Agency · Short-Form Paid Video",
    headline: "Native short-form video campaigns engineered for attention and action.",
    summary:
      "Our TikTok advertising services and TikTok Ads management help brands stand out in fast-moving feeds with creative hooks, audience testing and conversion-ready landing experiences.",
    capabilities: [
      "TikTok campaign strategy aligned with product category and buyer awareness",
      "In-Feed video, Spark Ads and native vertical creative formats",
      "Interest, behavioral and custom audience targeting across regions",
      "Rapid hook and visual pacing tests to fight creative fatigue early",
      "TikTok Pixel event tracking and weekly performance optimization",
    ],
    bestFor: "Consumer brands, e-commerce launches, visual products and top-of-funnel momentum.",
    futureRoute: "/services/tiktok-ads",
  },
];

export const SEO_CAPABILITIES: { title: string; copy: string }[] = [
  {
    title: "Keyword Research & Search Intent Analysis",
    copy: "We map commercial, comparison and informational queries to the exact stage of buyer readiness — prioritizing realistic ranking opportunities over empty search volume.",
  },
  {
    title: "Technical SEO & Website Structure",
    copy: "Crawlability, indexation health, Core Web Vitals, clean URL architecture, structured schema markup and internal linking that helps search engines understand your priority pages.",
  },
  {
    title: "On-Page SEO & Content Optimization",
    copy: "Clear heading hierarchies, semantic topic coverage, helpful service copy and natural metadata written for human readers first and search engines second.",
  },
];

export const SEO_STEPS: SeoStep[] = [
  {
    id: "technical",
    index: "01",
    label: "Technical SEO",
    title: "Clean crawl paths & fast site foundations",
    description:
      "Before chasing keywords, we verify that search crawlers can render, index and prioritize every revenue-generating page without bloat or broken links.",
    checks: ["Crawl & indexation audit", "Core Web Vitals hygiene", "Schema & semantic HTML"],
  },
  {
    id: "intent",
    index: "02",
    label: "Intent & Structure",
    title: "Keyword-to-content mapping without cannibalization",
    description:
      "Each service, category and guide targets a distinct search intent so pages reinforce one another through intentional internal linking instead of competing.",
    checks: ["Commercial vs informational split", "Topic-cluster architecture", "Internal anchor strategy"],
  },
  {
    id: "content",
    index: "03",
    label: "On-Page Depth",
    title: "Original pages engineered to answer buyer questions",
    description:
      "We refine page structure, headings, supporting visuals and helpful copy so visitors find clear answers quickly and stay engaged.",
    checks: ["Clear H1/H2/H3 hierarchy", "Original commercial copy", "Descriptive alt & metadata"],
  },
  {
    id: "reach",
    index: "04",
    label: "Local & Global",
    title: "Tailored visibility for Pakistan & international markets",
    description:
      "Local SEO strengthens regional visibility in cities like Lahore and across Pakistan, while international SEO aligns positioning, site structure and search language for global buyers.",
    checks: ["Regional search relevance", "Global buyer terminology", "Clean canonical setup"],
  },
];

export const SOCIAL_PILLARS: { index: string; title: string; copy: string }[] = [
  {
    index: "01",
    title: "Social Media Strategy & Positioning",
    copy: "Channel selection, audience voice and clear content pillars so every post reinforces what your business actually stands for.",
  },
  {
    index: "02",
    title: "Content Planning & Editorial Calendars",
    copy: "Structured monthly content calendars balancing educational stories, product clarity, behind-the-scenes craft and campaign moments.",
  },
  {
    index: "03",
    title: "Creative Direction & Social Media Management",
    copy: "Cohesive visual templates, motion cuts and consistent publishing cadence managed cleanly across your brand channels.",
  },
  {
    index: "04",
    title: "Audience Engagement & Campaign Coordination",
    copy: "Organic storytelling coordinated directly with paid launches, seasonal promotions and regular performance reviews.",
  },
];

export const DM_PROCESS: DmProcessStep[] = [
  {
    index: "01",
    title: "DISCOVER",
    subtitle: "Business, audience & audit",
    description:
      "We study your business model, existing ad accounts, website analytics, competitive landscape and target customers — whether you operate locally in Pakistan or across international markets.",
    deliverables: ["Channel & funnel audit", "Audience & intent review", "Tracking check"],
  },
  {
    index: "02",
    title: "STRATEGIZE",
    subtitle: "Channel mix & roadmap",
    description:
      "We build a sequenced digital marketing strategy tailored to your objectives and customer intent — defining which mix of paid ads, SEO and social channels makes commercial sense first.",
    deliverables: ["Channel prioritization", "Keyword & messaging map", "Measurement plan"],
  },
  {
    index: "03",
    title: "EXECUTE",
    subtitle: "Launch, creative & tracking",
    description:
      "Campaigns, ad creative variations, technical SEO improvements, content calendars and conversion tracking go live cleanly in coordinated weekly increments.",
    deliverables: ["Campaign & pixel build", "Creative & copy rollout", "On-page & technical updates"],
  },
  {
    index: "04",
    title: "OPTIMIZE",
    subtitle: "Measure, learn & refine",
    description:
      "We evaluate real performance signals, cut underperforming spend, iterate on winning angles and report transparently so every cycle gets sharper.",
    deliverables: ["Creative & bid iteration", "Search visibility tracking", "Plain-language reporting"],
  },
];

export const WHY_NOVAROX: { index: string; title: string; body: string }[] = [
  {
    index: "01",
    title: "Integrated Digital Marketing Under One Roof",
    body: "Paid ads, SEO, social media and web engineering operate inside one studio — eliminating the friction and conflicting advice that happens when separate vendors work in silos.",
  },
  {
    index: "02",
    title: "Strategy-Led Execution Over Generic Templates",
    body: "Every campaign starts with your margin reality, sales cycle and customer intent rather than recycled agency playbooks.",
  },
  {
    index: "03",
    title: "Creative & Technical Coordination",
    body: "Ad creative, landing page UX, server-side conversion tracking and technical SEO work together because NovaroX pairs marketing strategists with developers and designers.",
  },
  {
    index: "04",
    title: "Pakistan Roots, International Delivery Standards",
    body: "Based in Lahore, Pakistan, we understand local commercial nuance while partnering seamlessly via remote workflows with businesses across the US, UK, UAE, Canada and Australia.",
  },
  {
    index: "05",
    title: "Honest Measurement & Ongoing Optimization",
    body: "We separate media spend from management fees, focus on meaningful business metrics and review performance openly so you always know what is working and why.",
  },
  {
    index: "06",
    title: "Flexible Service Engagement",
    body: "Start with a single high-impact discipline such as SEO or Google Ads, or combine multiple channels into a unified growth roadmap as your needs expand.",
  },
];

export const DM_FAQS: DmFaq[] = [
  {
    question: "What does a digital marketing agency do?",
    answer:
      "A digital marketing agency helps businesses attract qualified attention online and convert it into leads, sales or brand equity. Depending on your goals, this covers search engine optimization (SEO), paid advertising across Google, Meta and TikTok, social media management, analytics tracking and ongoing conversion optimization.",
  },
  {
    question: "What digital marketing services does NovaroX offer?",
    answer:
      "NovaroX provides six core digital marketing services: performance marketing, Meta Ads (Facebook and Instagram), Google Ads (Search and PPC), TikTok Ads, SEO (technical, on-page, local and international), and social media marketing. Because we are also a web and AI studio, we align campaigns directly with landing pages and tracking.",
  },
  {
    question: "Which digital marketing services are best for my business?",
    answer:
      "The right channel mix depends on how your customers already buy. Google Ads works well when buyers are actively searching for a solution, Meta and TikTok Ads build demand and retarget audiences visually, and SEO compounds long-term organic visibility. During an initial discovery call, we recommend the channels that fit your stage and budget.",
  },
  {
    question: "How do I choose the right digital marketing agency?",
    answer:
      "Look for transparent measurement, clear ownership of your ad accounts and data, an understanding of your business model, and honest communication about timelines. Avoid agencies that guarantee specific Google rankings or overnight revenue without reviewing your product, pricing and website experience first.",
  },
  {
    question: "Do you work with businesses outside Pakistan?",
    answer:
      "Yes. While NovaroX is based in Lahore, Pakistan, we provide remote digital marketing services for international businesses across markets including the United States, United Kingdom, United Arab Emirates, Canada and Australia through structured async updates and scheduled strategy calls.",
  },
  {
    question: "Can you manage digital marketing campaigns for international businesses?",
    answer:
      "Yes. We structure paid media, search targeting, ad copy and SEO around the language, search behavior, time zone and buyer expectations of each target market, while keeping your reporting clear and centralized.",
  },
  {
    question: "How much do digital marketing services cost?",
    answer:
      "Investment depends on the scope of work, number of active channels, creative volume and whether you need a focused project or ongoing monthly management. After a short discovery call, we provide a written scope and transparent fee breakdown tailored to your requirements before any work begins.",
  },
  {
    question: "Is advertising spend included in digital marketing management fees?",
    answer:
      "Typically, agency management fees and paid advertising spend are separate, subject to your service agreement. Your media budget is paid directly to platforms such as Google, Meta or TikTok inside your own ad accounts, while our fee covers strategy, setup, creative testing, tracking and optimization.",
  },
  {
    question: "How long does SEO take to show results?",
    answer:
      "SEO is a compounding channel rather than an instant switch. Technical fixes and on-page improvements can begin improving crawl health within weeks, while meaningful organic search growth typically builds over three to six months or longer depending on competition, site history and content velocity.",
  },
  {
    question: "What is the difference between SEO and paid advertising?",
    answer:
      "Paid advertising (such as Google Ads, Meta Ads and TikTok Ads) generates immediate visibility while budget is active, making it ideal for testing offers and capturing near-term demand. SEO builds durable organic rankings in search engines over time so you earn traffic without paying for every click.",
  },
  {
    question: "What is the difference between performance marketing and digital marketing?",
    answer:
      "Digital marketing is the broad umbrella covering all online channels — including brand building, social media, content and SEO. Performance marketing focuses specifically on measurable, conversion-driven campaigns — typically paid search and paid social — where spend is continuously optimized against tracked actions.",
  },
  {
    question: "Do you manage Facebook, Instagram and TikTok advertising?",
    answer:
      "Yes. We manage Facebook and Instagram campaigns through Meta Ads Manager as well as short-form video campaigns on TikTok Ads Manager, covering audience research, creative testing frameworks, retargeting and conversion tracking.",
  },
  {
    question: "Can you manage Google Ads and Meta Ads together?",
    answer:
      "Yes, and running them together is often more effective than managing them in isolation. Meta Ads builds awareness and retargets engaged prospects, while Google Ads captures buyers actively searching for your services — with unified tracking showing how both contribute.",
  },
  {
    question: "Can small businesses use digital marketing services?",
    answer:
      "Yes. Small and growing businesses benefit from focusing on one or two high-impact channels first rather than spreading a limited budget across every platform. We structure practical scopes for local businesses in Pakistan and growing international teams alike.",
  },
  {
    question: "How do you measure digital marketing campaign performance?",
    answer:
      "We configure conversion tracking (such as form leads, calls, purchases and key user actions) before scaling spend, then evaluate campaigns on qualified lead volume, cost per acquisition, search visibility trends and funnel drop-off points rather than vanity impressions alone.",
  },
  {
    question: "Can I hire NovaroX for only one digital marketing service?",
    answer:
      "Yes. You can engage us for a single discipline — such as SEO services, Google Ads management or Meta Ads — or combine multiple channels into an integrated growth program when you are ready.",
  },
  {
    question: "Do you provide ongoing campaign reporting?",
    answer:
      "Yes. Every ongoing engagement includes clear, plain-language reporting covering what ran, what the data showed, what we adjusted and what we are testing next.",
  },
  {
    question: "How do I get started with NovaroX?",
    answer:
      "Book a 15-minute discovery call or send us a project query through our contact page. We review your current website and marketing goals, discuss realistic next steps and share a clear scope proposal.",
  },
];
