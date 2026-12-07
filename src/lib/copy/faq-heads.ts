// The text around each page's FAQ list (label, heading, introduction, link). Kept apart from the
// question lists so the client FAQ components can import it without every page's questions.
// Client-safe.

export const FAQ_HEADS: Record<string, Record<string, unknown>> = {
  "home.faq": {
    label: "FAQ",
    headingLines: ["Questions,", "**answered plainly.**"],
    intro: "Timelines, tools, measurement and what happens after launch. If your question is not here, ask it directly.",
    ctaLabel: "Send us a question",
    note: "Replies within one business day",
  },
  "contact.faq": {
    label: "FAQ",
    heading: "Frequently asked **questions.**",
    intro: "What to expect when working with us — response times, process, pricing and how we plug into your team.",
  },
  "ind.faq": {
    label: "Industries FAQ",
    heading: "Questions From Businesses Like Yours",
  },
  "dm.faq": {
    label: "Frequently asked questions",
    heading: "Digital Marketing Questions, **Answered.**",
    intro:
      "Clear answers on strategy, Google Ads, Meta Ads, TikTok Ads, SEO timelines, pricing structure and how we collaborate across Pakistan and international markets.",
    ctaLabel: "Ask your question directly",
  },
  "wd.faq": {
    label: "Web development FAQs",
    heading: "Web Development Questions, **Answered.**",
    intro:
      "Straight answers about cost, timelines, technology, SEO and working with a web development company in Pakistan — wherever your business is based.",
    ctaLabel: "Ask us something else",
  },
  "ec.faq": {
    label: "E-commerce development FAQs",
    heading: "Online Store Questions, **Answered**",
    intro: "Straight answers on cost, timelines, platforms, payments and SEO — for businesses in Pakistan and abroad.",
    ctaLabel: "Ask us about your store",
  },
  "ai.faq": {
    label: "AI automation FAQs",
    heading: "AI Automation Questions, **Answered**",
    intro:
      "What can be automated, how chatbots and integrations work, and how projects are scoped — for businesses in Pakistan and abroad.",
    ctaLabel: "Ask about your workflow",
  },
  "gd.faq": {
    label: "Graphic design FAQs",
    heading: "Questions About Our Design Services",
  },
  "abs.faq": {
    label: "AI business solutions FAQs",
    heading: "Common Questions About AI for Business",
  },
};

export type FaqHead = {
  label: string;
  heading: string;
  headingLines: string[];
  intro: string;
  ctaLabel: string;
  note: string;
};

/** A FAQ section's heading copy: stored section data over the defaults. */
export function faqHead(type: string, section?: object): FaqHead {
  return { ...FAQ_HEADS[type], ...section } as FaqHead;
}

type Faq = { question: string; answer: string };

/** A FAQ section's questions from its stored data (undefined → the component's code list). */
export function faqItems(section: object): Faq[] | undefined {
  const items = (section as { items?: unknown }).items;
  return Array.isArray(items) ? (items as Faq[]) : undefined;
}
