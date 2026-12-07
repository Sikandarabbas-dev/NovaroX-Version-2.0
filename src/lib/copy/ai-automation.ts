// Copy of the AI Automation page's designed middle sections. List defaults come from
// src/lib/ai-automation.ts; components lay the stored items over the code items by position
// (overlay), so ids and icons stay with their item. The example chat, workflow pipeline and
// integration record are illustrations and stay in code. Imported by client components.

import type { SectionCopy } from "./index";
import { AI_AREAS, AI_PROCESS, CHAT_CAPABILITIES, INTEGRATION_TYPES, SCENARIOS, WHY_NOVAROX_AI, WORKFLOW_POINTS } from "@/lib/ai-automation";

const LABEL = "Small label above the heading";
const PHOTO = "Use a real, licensed photograph (record its source in docs/image-credits.md).";

export const AI_COPY: Record<string, SectionCopy> = {
  "ai.solutions": {
    defaults: {
      label: "What we automate",
      heading: "Automation for the Work That **Slows You Down**",
      text: "Our AI workflow automation focuses on five areas where repetitive work piles up fastest — each one built around how your team already works.",
      areas: AI_AREAS.map((a) => ({ title: a.title, copy: a.copy, flow: [...a.flow] })),
    },
    options: {
      labels: { label: LABEL, areas: "Areas", "areas.flow": "Example flow (one step per row)" },
      hints: { "areas.flow": "Steps containing “AI” are highlighted; the last step is the result." },
      required: ["areas.copy"],
    },
  },
  "ai.workflows": {
    defaults: {
      label: "AI-powered business workflows",
      heading: "From Trigger to Result, **Automatically**",
      text: "Every automated workflow follows the same shape: something happens, AI makes sense of it, the right action runs and you get a result — with people approving the steps that need judgement. Pick an example to see it in motion.",
      reviewLabel: "Human review step",
      scenarios: SCENARIOS.map((s) => ({
        label: s.label,
        trigger: { ...s.trigger },
        ai: { ...s.ai },
        action: { ...s.action },
        result: { ...s.result },
        review: s.review,
      })),
      note: "Illustrative examples — each real workflow is designed around your tools and rules.",
      points: WORKFLOW_POINTS.map((p) => ({ title: p.title, copy: p.copy })),
    },
    options: {
      growable: ["points"],
      labels: {
        label: LABEL,
        reviewLabel: "Review toggle label",
        scenarios: "Example workflows",
        "scenarios.label": "Tab label",
        "scenarios.trigger": "Trigger",
        "scenarios.ai": "AI processing",
        "scenarios.action": "Action",
        "scenarios.result": "Result",
        "scenarios.review": "Human review note",
        note: "Note under the example",
        points: "Points",
      },
      required: ["reviewLabel", "scenarios.label", "points.copy"],
    },
  },
  "ai.chatbot": {
    defaults: {
      label: "AI chatbots & customer support automation",
      heading: "AI Assistants That Know **When to Hand Over**",
      text: "An AI chatbot on your website or support channel can take care of the routine questions and requests that arrive all day — and pass everything else to your team with the details already collected. Answers come from content you approve, and a person is always one step away.",
      capabilities: [...CHAT_CAPABILITIES],
    },
    options: {
      growable: ["capabilities"],
      labels: { label: LABEL, capabilities: "Capabilities" },
      hints: { capabilities: "The example conversation beside them is an illustration and stays as designed." },
    },
  },
  "ai.integrations": {
    defaults: {
      label: "Business integrations & automation",
      heading: "Connect Your Systems. **Move Data Once.**",
      text: "Our AI integration services link the tools you already pay for, so information entered in one place reaches every system that needs it — cleaned, structured and without re-typing. We connect only what your platforms support.",
      types: INTEGRATION_TYPES.map((t) => ({ title: t.title, copy: t.copy })),
      note: "Need the integration built into a new website or online store? See our [web development](/services/web-development) and [e-commerce development](/services/ecommerce-development) services",
    },
    options: {
      growable: ["types"],
      labels: { label: LABEL, types: "Integration types", note: "Note at the bottom" },
      hints: { types: "The form-to-CRM example above them is an illustration and stays as designed." },
      required: ["types.copy"],
    },
  },
  "ai.process": {
    defaults: {
      label: "Our AI automation process",
      heading: "Six Steps From Manual Work to **Reliable Automation**",
      text: "Business process automation only pays off when it fits how people really work. So we start on the whiteboard, not in the code — and keep you involved at every step.",
      image: {
        src: "/images/ai-automation/team-mapping-process-sticky-notes.webp",
        alt: "Two people mapping a process with sticky notes on a glass wall",
      },
      imageCaption: "Step 1 starts with mapping the real workflow",
      outputLabel: "Output:",
      steps: AI_PROCESS.map((s) => ({ title: s.title, copy: s.copy, output: s.output })),
    },
    options: {
      labels: { label: LABEL, imageCaption: "Image caption", outputLabel: "Output label", steps: "Steps", "steps.output": "Output" },
      hints: { image: PHOTO },
      required: ["steps.copy", "outputLabel"],
    },
  },
  "ai.why": {
    defaults: {
      label: "Why choose NovaroX",
      heading: "Automation Built Around **Your Business**",
      text: "As an AI automation company working with growing businesses, we care less about impressive demos and more about workflows your team trusts and keeps using. [Meet the team](/about).",
      reasons: WHY_NOVAROX_AI.map((w) => ({ title: w.title, copy: w.copy })),
    },
    options: {
      growable: ["reasons"],
      labels: { label: LABEL, reasons: "Reasons" },
      required: ["reasons.copy"],
    },
  },
};
