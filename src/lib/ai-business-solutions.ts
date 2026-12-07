// Content for /services/ai-business-solutions.
//
// Source-of-truth notes (what the copy below is allowed to claim):
// - Verified: content.ts lists AI Business Solutions ("Assistants, forecasting and decision
//   tools built on your data — with governance and evaluation from day one"); the Premium plan
//   includes "Custom AI systems and integrations" and a "Security and governance review";
//   web-development.ts covers Next.js builds and REST/JSON API integrations; the home FAQ names
//   HubSpot, GA4 and CMS integrations; the team includes an AI specialist and web developers.
// - Not claimed: named AI model vendors or platforms, accuracy figures, client results,
//   prices or timelines. Every interface on the page is a labelled concept, not a client product.
//
// Distinction from /services/ai-automation: that page owns workflow automation, chatbots for
// customer support and tool-to-tool integrations ("AI automation services", "AI integration
// services"). This page owns AI-powered applications, knowledge assistants, data analysis and
// decision support ("AI business solutions", "custom AI solutions", "AI development services").
//
// Keyword map (Google autocomplete and a SERP review; no paid tool, so no volumes, difficulty or
// CPC are claimed):
// - Primary: "AI business solutions" / "AI solutions for business" → title, H1, intro, schema.
// - Company (PK): "AI development company in Pakistan", "AI companies in Pakistan",
//   "AI solutions Pakistan" → hero note, FAQ.
// - Build: "custom AI solutions (for business / small businesses)", "AI application
//   development", "AI-powered business applications", "custom AI development services" →
//   sections 2–3.
// - Data: "business intelligence AI", "AI data analysis for business", "AI knowledge base for
//   business" → sections 3–4.
// - International: "AI development services in USA / Australia / Dubai", "AI solutions UK /
//   Dubai", "enterprise AI solutions" → FAQ, meta description.
// - Informational: "how can AI help my business", "AI solutions for small businesses" → FAQ.
// - Not targeted: Lahore/Karachi city terms (no autocomplete evidence), jobs/courses/salaries,
//   "AI automation" and "AI integration services" (AI Automation page).

export type SolutionArea = {
  id: "apps" | "data" | "assistants" | "cx" | "integration";
  title: string;
  copy: string;
};

export const SOLUTION_AREAS: SolutionArea[] = [
  {
    id: "apps",
    title: "AI-Powered Business Applications",
    copy: "Custom web applications with AI built in — for searching, summarising, drafting and analysing the information your team works with.",
  },
  {
    id: "data",
    title: "Intelligent Data Analysis",
    copy: "Tools that turn spreadsheets, reports and records into clear summaries, trends and questions worth asking.",
  },
  {
    id: "assistants",
    title: "AI Assistants for Business Teams",
    copy: "Internal assistants that answer questions from your own documents and policies, with links to the source.",
  },
  {
    id: "cx",
    title: "AI-Powered Customer Experiences",
    copy: "Smarter search, recommendations and self-service on your website or portal, designed around your customers.",
  },
  {
    id: "integration",
    title: "AI Inside Your Existing Systems",
    copy: "AI capabilities added to the applications and data you already rely on, through their APIs — no rip-and-replace.",
  },
];

export type AppView = {
  id: "processing" | "search" | "documents" | "knowledge" | "analysis" | "decisions";
  label: string;
  title: string;
  copy: string;
};

export const APP_VIEWS: AppView[] = [
  {
    id: "search",
    label: "Intelligent search",
    title: "Find answers, not just files",
    copy: "Search by meaning across documents, records and notes — results ranked by relevance with the matching passage highlighted.",
  },
  {
    id: "documents",
    label: "Document understanding",
    title: "Key details pulled from long documents",
    copy: "Contracts, invoices and reports summarised, with dates, amounts and obligations extracted for review.",
  },
  {
    id: "knowledge",
    label: "Knowledge assistant",
    title: "Ask your company's knowledge",
    copy: "Staff ask questions in plain language and get answers drawn from approved content, with the sources cited.",
  },
  {
    id: "processing",
    label: "Information processing",
    title: "Unstructured input, organised",
    copy: "Emails, notes and forms classified, tagged and turned into structured records your systems can use.",
  },
  {
    id: "analysis",
    label: "Data analysis",
    title: "Explore data by asking",
    copy: "Ask a question about your data and get a chart and a short explanation instead of building a report by hand.",
  },
  {
    id: "decisions",
    label: "Decision support",
    title: "Options compared, people decide",
    copy: "AI lays out options against your criteria and flags the trade-offs — the decision stays with your team.",
  },
];

export const INSIGHT_POINTS = [
  { title: "Data interpretation", copy: "Plain-language explanations of what the numbers show." },
  { title: "Reporting assistance", copy: "Draft summaries for weekly and monthly reports, ready to check." },
  { title: "Information extraction", copy: "Figures and fields pulled from documents into tables." },
  { title: "Pattern identification", copy: "Unusual changes and trends flagged for a closer look." },
  { title: "Intelligent insights", copy: "Questions worth asking, surfaced from your own data." },
  { title: "Decision-support interfaces", copy: "Dashboards that explain, not just display." },
];

export type SystemNode = {
  id: "apps" | "internal" | "apis" | "data" | "customer" | "knowledge";
  label: string;
  example: string;
  copy: string;
};

export const SYSTEM_NODES: SystemNode[] = [
  { id: "apps", label: "Business applications", example: "CRM, e.g. HubSpot", copy: "Customer and sales records give the AI context — and receive its summaries and suggestions back." },
  { id: "internal", label: "Internal tools", example: "Admin panels, dashboards", copy: "AI features appear inside the tools your team already opens every day." },
  { id: "apis", label: "APIs", example: "REST / JSON, webhooks", copy: "Documented APIs connect the AI layer to each system securely, one integration at a time." },
  { id: "data", label: "Business data sources", example: "Databases, spreadsheets", copy: "Structured data is read with the right permissions, so answers reflect your real numbers." },
  { id: "customer", label: "Customer-facing apps", example: "Website, portal", copy: "Search, recommendations and self-service powered by the same AI layer." },
  { id: "knowledge", label: "Knowledge systems", example: "Docs, policies, wikis", copy: "Approved documents become the source of truth for assistants and search." },
];

export const ABS_PROCESS = [
  { title: "Business Discovery", copy: "Goals, users, data and constraints — what success would actually change.", gate: "Is there a real problem worth solving?" },
  { title: "Problem & Opportunity Analysis", copy: "Where AI genuinely helps, where simpler software is enough, and what data is available.", gate: "Is AI the right tool?" },
  { title: "AI Solution Planning", copy: "Scope, architecture, data access, review points and how quality will be measured.", gate: "Plan and scope agreed" },
  { title: "Development & Integration", copy: "The application is built in increments and connected to your systems, with regular demos.", gate: "Works with real data" },
  { title: "Testing & Deployment", copy: "Tested with realistic questions and edge cases, then launched with monitoring and handover.", gate: "Live and monitored" },
];

export const WHY_NOVAROX_ABS = [
  { title: "Practical AI implementation", copy: "AI where it measurably helps — and plain software where it doesn't." },
  { title: "Business-oriented solutions", copy: "Built around a business problem and its users, not a technology trend." },
  { title: "Thoughtful system integration", copy: "Works with your existing applications and data, with permissions respected." },
  { title: "Scalable development", copy: "Clean architecture that can grow from a pilot to wider use." },
  { title: "User-friendly applications", copy: "Interfaces designed so non-technical staff use them confidently." },
  { title: "Clear communication", copy: "Honest about what AI can and can't do, in plain language." },
];

export const ABS_FAQS = [
  {
    question: "What are AI business solutions?",
    answer:
      "AI business solutions are software applications and features that use AI to help a business work with its information — for example knowledge assistants, intelligent search, document understanding, data analysis tools and decision-support dashboards. NovaroX designs and builds these around your processes and data.",
  },
  {
    question: "How can AI help a business?",
    answer:
      "AI can help teams find information faster, understand long documents, analyse data in plain language, draft reports and compare options before a decision. The value depends on your data and how the solution is designed, which is why we start with discovery rather than promises.",
  },
  {
    question: "Can AI be integrated into existing business applications?",
    answer:
      "Often, yes — where the application offers an API or another supported way to connect. We add AI capabilities to existing systems and data sources through documented APIs, and confirm what each system supports during discovery.",
  },
  {
    question: "What is the difference between AI automation and AI business solutions?",
    answer:
      "AI automation focuses on running repetitive workflows automatically — moving information between tools and handling routine tasks. AI business solutions are applications people use to search, analyse, understand and decide. Many businesses use both; see our AI automation services for the workflow side.",
  },
  {
    question: "Are AI solutions suitable for small businesses?",
    answer:
      "Yes, when they solve a specific problem. A focused tool — such as an assistant that answers staff questions from your own documents — can be a practical first step. We usually recommend starting small and expanding once it proves useful.",
  },
  {
    question: "How do businesses get started with AI implementation?",
    answer:
      "Start with one clear problem and the data behind it. We run a discovery session, check whether AI is the right fit, and propose a scoped first version you can test with real users before investing further.",
  },
  {
    question: "Do you work with businesses outside Pakistan?",
    answer:
      "Yes. NovaroX is an AI development company based in Lahore, Pakistan, working with businesses in Pakistan and internationally — including the US, UK, UAE and Australia — through remote collaboration.",
  },
];
