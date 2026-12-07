// Copy of the final call-to-action section of each page. Headings mark their highlighted words
// with **double asterisks**. The buttons keep their behaviour (the inquiry form, the booking
// page); their labels and plain links are editable. Illustrations and the "Also from NovaroX"
// service links stay part of the design.

import type { SectionCopy } from "./index";

const cta = (defaults: Record<string, unknown>, extra: SectionCopy["options"] = {}): SectionCopy => ({
  defaults,
  options: {
    ...extra,
    required: ["primaryLabel", "secondaryLabel", "secondaryHref", ...(extra.required ?? [])],
    hints: {
      primaryLabel: "Opens the project inquiry form.",
      ...extra.hints,
    },
  },
});

export const CTA_COPY: Record<string, SectionCopy> = {
  "about.cta": cta(
    {
      eyebrow: "Let’s talk",
      heading: "Tell us where you want your business **to go next.**",
      text: "Share your goals and the challenges in the way. We’ll tell you honestly where we can help and what we would do first.",
      primaryLabel: "Send Your Query",
      secondaryLabel: "Book a 15-Minute Call",
    },
    { hints: { secondaryLabel: "Opens the Book a Call page." } },
  ),
  "ind.cta": cta({
    eyebrow: "Start the conversation",
    heading: "Tell Us How **Your Industry** Works.",
    text: "Share your sector, your customers and what’s slowing you down. We’ll tell you honestly which services would help first — and which ones can wait.",
    primaryLabel: "Discuss Your Industry Needs",
    secondaryLabel: "Contact NovaroX",
    secondaryHref: "/contact",
    servicesTitle: "Explore our services",
  }),
  "dm.cta": cta(
    {
      eyebrow: "Start With NovaroX",
      heading: "Let’s Build Your Next **Growth Story.**",
      text: "Whether you’re looking to strengthen your digital presence, improve campaign performance or build a more effective marketing strategy, let’s explore the right approach for your business.",
      primaryLabel: "Book a 15-Minute Call",
      secondaryLabel: "Send Your Query",
    },
    { hints: { primaryLabel: "Opens the booking link.", secondaryLabel: "Opens the project inquiry form." } },
  ),
  "wd.cta": cta(
    {
      eyebrow: "npm run your-idea",
      heading: "Have an Idea? **Let’s Build It.**",
      text: "Tell us what you’re planning to build. We’ll help you explore the right development approach and turn your requirements into a practical digital solution.",
      primaryLabel: "Discuss Your Project",
      secondaryLabel: "Send Your Query",
    },
    { hints: { secondaryLabel: "Opens an email to the address in Site settings." } },
  ),
  "ec.cta": cta({
    eyebrow: "Let’s talk about your store",
    heading: "Ready to Build Your **Online Store?**",
    text: "Tell us what you sell, who you sell to and where. We’ll recommend the right platform and approach, outline the scope and send a clear quote — whether you’re launching your first store or improving one that already sells.",
    primaryLabel: "Start Your Online Store",
    secondaryLabel: "Contact NovaroX",
    secondaryHref: "/contact",
  }),
  "ai.cta": cta(
    {
      eyebrow: "Let’s map your first workflow",
      heading: "Ready to Automate Your **Business?**",
      text: "Tell us which tasks take too much of your team’s time. We’ll look at how the work flows today and recommend a practical place to start with AI automation.",
      primaryLabel: "Automate Your Business",
      secondaryLabel: "Contact NovaroX",
      secondaryHref: "/contact",
      stepsTitle: "What happens next",
      steps: [
        { title: "Tell us about the process", copy: "What happens today, which tools are involved and where time is lost." },
        { title: "We review and recommend", copy: "Which workflow to automate first and how AI and people share the work." },
        { title: "You get a clear scope", copy: "Steps, integrations and a quote before anything is built." },
      ],
    },
    { labels: { steps: "Next steps" } },
  ),
  "gd.cta": cta({
    eyebrow: "Start a design project",
    heading: "Let’s Create Something **Remarkable** for Your Brand.",
    text: "Tell us what you need designed, who it’s for and where it will be used. We’ll come back with a clear scope, the deliverables included and a quote.",
    primaryLabel: "Start Your Design Project",
    secondaryLabel: "Contact NovaroX",
    secondaryHref: "/contact",
  }),
  "abs.cta": cta(
    {
      eyebrow: "Talk to us about AI",
      heading: "Let’s Build Smarter **Business Solutions.**",
      text: "Share the problem you want to solve and the information behind it. We’ll tell you honestly whether AI is the right fit and propose a scoped first version.",
      primaryLabel: "Discuss Your Business Needs",
      secondaryLabel: "Contact NovaroX",
      secondaryHref: "/contact",
      promptsTitle: "Good questions to bring",
      prompts: [
        "Where does my team lose the most time looking for information?",
        "Which reports could explain themselves?",
        "What decisions would better data make easier?",
      ],
    },
    { labels: { prompts: "Questions" }, hints: { prompts: "The first three get the staggered layout." } },
  ),
};
