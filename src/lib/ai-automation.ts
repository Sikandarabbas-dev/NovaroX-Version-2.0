// Content for /services/ai-automation.
//
// Source-of-truth notes (what the copy below is allowed to claim):
// - Verified in this repo: content.ts describes the service as "connected workflows, internal
//   tools and agents with human review"; the Growth plan includes an "AI automation pilot" and
//   Premium "Custom AI systems and integrations"; team.ts lists an AI Automation Specialist
//   (AI Workflow Automation, Intelligent Process Solutions); the home FAQ names HubSpot, GA4 and
//   CMS integrations; web-development.ts covers REST/JSON API integrations; the live site lists
//   automated email campaigns; NovaroX is based in Lahore and works remotely with clients in the
//   US, UK, UAE, Canada and Australia (digital-marketing.ts).
// - Not verified, so never claimed: named automation platforms (Zapier, Make, n8n), named AI
//   model vendors, WhatsApp/voice bots, prices, timelines, client results or statistics.
//
// Keyword map (research: Google autocomplete gl=pk/us/gb, SERP review — no paid tool, so no
// volumes/KD/CPC are claimed):
// - Primary: "AI automation services" → title, H1, intro, Service schema.
// - Agency/company (PK): "AI automation agency in Pakistan", "AI automation companies in
//   Pakistan", "AI automation services in Lahore" → hero note, FAQ.
// - Workflow: "AI workflow automation", "business process automation services",
//   "workflow automation services" → sections 2–3.
// - Support: "AI chatbot development services", "AI customer service automation" → section 4.
// - Integration: "AI integration services" → section 5.
// - Informational: "what is AI automation", "AI automation for small businesses" → FAQ.
// - Not targeted: Karachi/Islamabad (no office), course/job queries (not commercial),
//   "marketing automation" (Digital Marketing page), website/API builds (Web Development page).

export type AutomationArea = {
  id: "workflow" | "support" | "leads" | "documents" | "integrations";
  title: string;
  copy: string;
  flow: string[];
};

export const AI_AREAS: AutomationArea[] = [
  {
    id: "workflow",
    title: "Business Workflow Automation",
    copy: "Repetitive, rule-based steps — copying data, sending updates, creating tasks — run automatically between the tools you already use.",
    flow: ["New request", "Sorted by AI", "Task created", "Team notified"],
  },
  {
    id: "support",
    title: "AI-Powered Customer Support",
    copy: "An AI assistant answers routine questions from content you approve and hands everything else to your team, with the conversation attached.",
    flow: ["Customer question", "Answer from your content", "Handoff when needed"],
  },
  {
    id: "leads",
    title: "Lead Management & Qualification",
    copy: "New inquiries are captured, checked against your qualification criteria and routed to the right person — straight into your CRM.",
    flow: ["Form or chat", "Qualified by AI", "CRM record", "Owner assigned"],
  },
  {
    id: "documents",
    title: "Data Processing & Document Workflows",
    copy: "AI reads emails, forms and documents, extracts the details you need and files them where they belong — with review for anything uncertain.",
    flow: ["Document in", "Fields extracted", "Checked if unsure", "Saved to your system"],
  },
  {
    id: "integrations",
    title: "Business Application Integrations",
    copy: "CRM, email, forms and business apps connected through APIs and webhooks, so information is entered once and stays in sync.",
    flow: ["Event in app A", "API / webhook", "App B updated"],
  },
];

export const WORKFLOW_POINTS = [
  { title: "Repetitive task automation", copy: "Hand off the copy-paste, status updates and follow-ups that fill the day." },
  { title: "Information processing", copy: "Read messages, forms and documents and turn them into structured data." },
  { title: "Workflow triggers", copy: "Start the right process the moment a form, email or record changes." },
  { title: "Decision support", copy: "Classify, prioritise and summarise so people decide faster, with context." },
  { title: "Automated task routing", copy: "Send each request to the right person, queue or system automatically." },
  { title: "Human review & approval", copy: "Keep a person in the loop wherever accuracy, tone or risk matters." },
];

export type WorkflowStage = { title: string; detail: string };
export type Scenario = {
  id: "lead" | "support" | "document";
  label: string;
  trigger: WorkflowStage;
  ai: WorkflowStage;
  action: WorkflowStage;
  result: WorkflowStage;
  review: string;
};

export const SCENARIOS: Scenario[] = [
  {
    id: "lead",
    label: "New website lead",
    trigger: { title: "Inquiry form submitted", detail: "Name, company, budget and message arrive from your website." },
    ai: { title: "AI reads and qualifies", detail: "Identifies the service needed and urgency, and checks it against your criteria." },
    action: { title: "CRM record + owner", detail: "Creates or updates the contact and assigns the right salesperson." },
    result: { title: "Fast, informed follow-up", detail: "Sales replies with full context — no copying between tools." },
    review: "Unclear or high-value leads are flagged for a person to check first.",
  },
  {
    id: "support",
    label: "Customer email",
    trigger: { title: "Support email arrives", detail: "A customer writes in about an order, booking or account." },
    ai: { title: "AI classifies and drafts", detail: "Recognises the request type and drafts a reply from your approved help content." },
    action: { title: "Routed with a draft", detail: "Sends it to the right queue with the suggested reply attached." },
    result: { title: "Quicker, consistent answers", detail: "Routine questions are handled faster; complex ones reach the right person." },
    review: "Your team approves drafted replies before anything is sent.",
  },
  {
    id: "document",
    label: "Invoice or form",
    trigger: { title: "Document uploaded", detail: "An invoice, order form or application lands in a shared inbox or folder." },
    ai: { title: "AI extracts the details", detail: "Pulls out names, dates, amounts and line items into structured fields." },
    action: { title: "Validated and recorded", detail: "Checks the fields against your rules and saves them to your system." },
    result: { title: "Data entered once", detail: "Consistent records with a clear log of what was processed." },
    review: "Low-confidence fields go to a reviewer instead of being guessed.",
  },
];

export const CHAT_CAPABILITIES = [
  "Answer common questions from content you approve",
  "Handle routine inquiries around the clock",
  "Collect customer details before a handoff",
  "Route conversations to the right team",
  "Support existing customer-service workflows",
];

export const INTEGRATION_TYPES = [
  { title: "CRM systems", copy: "Contacts, deals and owners kept current — for example in HubSpot." },
  { title: "Email platforms", copy: "Notifications, replies and follow-ups triggered by real events." },
  { title: "Forms & lead capture", copy: "Website and campaign forms that feed the right workflow." },
  { title: "Business applications", copy: "The operational tools your team works in every day." },
  { title: "Data & spreadsheets", copy: "Records cleaned, structured and synced instead of re-typed." },
  { title: "APIs & webhooks", copy: "Documented REST/JSON APIs and webhooks connecting it all." },
];

export const AI_PROCESS = [
  { title: "Business Workflow Discovery", copy: "We map how the work happens today — steps, tools, people, volumes and where time is lost.", output: "Workflow map" },
  { title: "Automation Strategy", copy: "We choose the processes worth automating first and agree what success looks like.", output: "Prioritised roadmap" },
  { title: "Solution Design", copy: "Triggers, AI steps, rules, review points and data flow are designed before anything is built.", output: "Solution blueprint" },
  { title: "Development & Integration", copy: "We build the automation and connect it to your tools, testing safely before go-live.", output: "Working automation" },
  { title: "Testing & Optimisation", copy: "Real examples, edge cases and failure handling are tested; prompts and rules are refined.", output: "Tested and approved" },
  { title: "Deployment & Support", copy: "Go-live with monitoring, documentation and training, then improvements as you use it.", output: "Live and documented" },
];

export const WHY_NOVAROX_AI = [
  { title: "Business-focused automation", copy: "We start from the process and the outcome, not from a tool we want to sell." },
  { title: "Practical workflow improvements", copy: "Small, useful automations first — expanded once they prove their worth." },
  { title: "Thoughtful AI implementation", copy: "AI where it helps, rules where they're enough, and human review where it matters." },
  { title: "Connected business systems", copy: "Automation that fits your CRM, inbox and apps instead of adding another silo." },
  { title: "Maintainable solutions", copy: "Documented workflows your team understands, can monitor and can change." },
  { title: "Clear project communication", copy: "Plain-language decisions and regular progress you can see." },
];

export const AI_FAQS = [
  {
    question: "What are AI automation services?",
    answer:
      "AI automation services combine workflow automation with AI that can read, classify and draft. Standard automation moves information between tools when something happens; AI adds the ability to understand unstructured input — emails, messages and documents — and decide which path a task should take. NovaroX designs, builds and connects these workflows around your processes, with human review where it matters.",
  },
  {
    question: "How can AI automation help a business?",
    answer:
      "It reduces repetitive manual work, shortens response times and keeps information consistent across systems — fewer copy-paste errors, faster lead follow-up and more staff time for work that needs judgement. The real impact depends on your volumes and processes, which is why we start with discovery rather than promises.",
  },
  {
    question: "Which business processes can be automated?",
    answer:
      "Good candidates are repetitive, frequent and rule-based or text-heavy: lead capture and routing, customer inquiries, email triage, data entry from forms and documents, notifications and approvals, CRM updates and routine reporting. Work that needs nuanced judgement keeps a person in the loop.",
  },
  {
    question: "Can AI automation connect different business applications?",
    answer:
      "Yes, where the applications offer an API, webhooks or a supported integration. We connect tools such as CRMs (for example HubSpot), email platforms, forms and business apps through documented APIs, and confirm what each system supports during discovery.",
  },
  {
    question: "Can AI chatbots support customer service?",
    answer:
      "Yes, for the right tasks. An AI assistant can answer common questions from content you approve, handle routine inquiries, collect customer details and route conversations to your team. It should hand over to a person when it isn't confident or when the customer asks — we design that handoff from the start.",
  },
  {
    question: "Is AI automation suitable for small businesses?",
    answer:
      "Often, yes. Small teams feel repetitive work the most, and one well-chosen automation — such as lead routing or inquiry handling — is a practical first step. We usually recommend starting with a single focused workflow and expanding once it proves useful.",
  },
  {
    question: "How long does it take to implement an AI automation solution?",
    answer:
      "It depends on the number of steps, the systems involved and how much testing the workflow needs. A single focused workflow is a much smaller project than automation that spans several departments. We give you a timeline once discovery has defined the scope.",
  },
  {
    question: "Do you work with businesses outside Pakistan?",
    answer:
      "Yes. NovaroX is an AI automation agency based in Lahore, Pakistan, working with businesses across Pakistan and internationally — including the US, UK, UAE and Australia — through remote collaboration.",
  },
];
