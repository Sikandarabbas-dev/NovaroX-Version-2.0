// The FAQ lists of every page, editable in the CMS (questions can be added, removed and
// reordered). The code lists remain the defaults and the no-database fallback.

import type { SectionCopy } from "./index";
import { FAQS as HOME_FAQS } from "@/lib/content";
import { FAQS as CONTACT_FAQS } from "@/lib/faqs";
import { INDUSTRY_FAQS } from "@/lib/industries";
import { DM_FAQS } from "@/lib/digital-marketing";
import { WD_FAQS } from "@/lib/web-development";
import { EC_FAQS } from "@/lib/ecommerce-development";
import { AI_FAQS } from "@/lib/ai-automation";
import { DESIGN_FAQS } from "@/lib/graphic-design";
import { ABS_FAQS } from "@/lib/ai-business-solutions";

import { FAQ_HEADS } from "./faq-heads";

export { faqItems, faqHead } from "./faq-heads";

type Faq = { question: string; answer: string };

const faqCopy = (type: string, list: readonly Faq[]): SectionCopy => ({
  defaults: { ...FAQ_HEADS[type], items: list.map(({ question, answer }) => ({ question, answer })) },
  options: {
    growable: ["items"],
    labels: { label: "Small label above the heading", items: "Questions", note: "Small note under the button" },
    hints: { items: "Shown in this order. Keep answers short and factual.", ctaLabel: "Opens the project inquiry form." },
    required: ["ctaLabel"],
  },
});

export const FAQ_COPY: Record<string, SectionCopy> = {
  "home.faq": faqCopy("home.faq", HOME_FAQS),
  "contact.faq": faqCopy("contact.faq", CONTACT_FAQS),
  "ind.faq": faqCopy("ind.faq", INDUSTRY_FAQS),
  "dm.faq": faqCopy("dm.faq", DM_FAQS),
  "wd.faq": faqCopy("wd.faq", WD_FAQS),
  "ec.faq": faqCopy("ec.faq", EC_FAQS),
  "ai.faq": faqCopy("ai.faq", AI_FAQS),
  "gd.faq": faqCopy("gd.faq", DESIGN_FAQS),
  "abs.faq": faqCopy("abs.faq", ABS_FAQS),
};
