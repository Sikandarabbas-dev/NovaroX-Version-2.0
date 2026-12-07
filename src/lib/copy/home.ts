// Copy of the Home page's designed middle sections. Defaults come from the content modules they
// were written in (src/lib/content.ts), so nothing changes until it is edited in the CMS.
// Lists tied to a layout (six service cards, the six-card process fan, three pricing plans,
// three About cards) can be edited and reordered but not grown. Imported by client components
// too: keep it plain data.

import type { SectionCopy } from "./index";
import { PLANS, PROCESS, SERVICES } from "@/lib/content";

const INQUIRY = "Opens the project inquiry form.";

export const HOME_COPY: Record<string, SectionCopy> = {
  "home.logos": {
    defaults: {
      eyebrow: "Who we’ve worked with",
      heading: "Organisations that have trusted NovaroX with their digital work",
      linkLabel: "Industries we serve",
    },
    options: {
      labels: { linkLabel: "Link label" },
      hints: { linkLabel: "Links to the Industries page. The logos themselves are fixed: they are supplied by the clients." },
      required: ["linkLabel"],
    },
  },
  "home.services": {
    defaults: {
      label: "What we do",
      headingLines: ["Six disciplines.", "**One growth system.**"],
      text: "Marketing, product and AI rarely work when they sit in separate silos. We run them as one team with one roadmap.",
      ctaLabel: "Discuss your roadmap",
      linkLabel: "Learn more",
      services: SERVICES.map((s) => ({
        slug: s.slug,
        index: s.index,
        title: s.title,
        tag: s.tag,
        description: s.description,
        image: { src: s.image, alt: s.alt },
      })),
    },
    options: {
      labels: { label: "Small label above the heading", linkLabel: "Card link label", services: "Service cards" },
      hints: {
        headingLines: "One row per line. Wrap the highlighted words in **double asterisks**.",
        ctaLabel: INQUIRY,
        services: "Each card links to its service page.",
        "services.image": "Use a real, licensed photograph (record its source in docs/image-credits.md).",
      },
      required: ["ctaLabel", "linkLabel", "services.description"],
    },
  },
  "home.about": {
    defaults: {
      label: "About NovaroX",
      heading: "A digital partner built for the **next decade.**",
      text: "Established in 2025, NovaroX is a digital growth and technology studio. We bring strategy, marketing, design, development and AI into one team, so the work behind your growth fits together instead of being split across separate suppliers.",
      primaryLabel: "More about NovaroX",
      primaryHref: "/about",
      secondaryLabel: "Start a conversation",
      pillars: [
        {
          title: "Mission",
          body: "Help businesses grow through clear strategy, creative execution, reliable technology and AI that solves real problems.",
        },
        {
          title: "Vision",
          body: "Be the studio businesses turn to when they need to adapt, compete and grow as the digital landscape keeps changing.",
        },
        {
          title: "Approach",
          body: "Understand the business first, agree priorities, build with design and technology, then keep improving from real results.",
        },
      ],
    },
    options: {
      labels: { label: "Small label above the heading", primaryHref: "Main button link", pillars: "Cards", "pillars.title": "Name" },
      hints: { secondaryLabel: INQUIRY, "pillars.title": "Shown as “Our …” (e.g. Mission → Our mission)." },
      required: ["primaryHref", "pillars.body"],
    },
  },
  "home.industries": {
    defaults: {
      label: "Industries we serve",
      heading: "Built around how **your industry** works.",
      text: "Clinics, campuses, retailers, manufacturers and hotels each win customers differently. We shape marketing, websites, e-commerce, design and AI around that.",
      profileLabel: "Full profile",
      cardLinkLabel: "See how we help",
      footerText: "See the challenges we solve and the services that fit each sector.",
      footerLinkLabel: "Explore all industries",
    },
    options: {
      labels: {
        label: "Small label above the heading",
        profileLabel: "Profile link label (desktop)",
        cardLinkLabel: "Card link label (mobile)",
        footerText: "Text above the button",
        footerLinkLabel: "Button label",
      },
      hints: { label: "The industries themselves are edited with the Industries page." },
      required: ["profileLabel", "cardLinkLabel", "footerLinkLabel"],
    },
  },
  "home.process": {
    defaults: {
      eyebrow: "How we work",
      heading: "A six-step system, from first audit to **compounding growth.**",
      text: "Every step has clear owners, visible progress and a decision to make before the next one begins.",
      hint: "Hover, tap or tab to a card to open it.",
      steps: PROCESS.map((p) => ({
        index: p.index,
        icon: p.icon,
        title: p.title,
        description: p.description,
        deliverables: [...p.deliverables],
      })),
    },
    options: {
      labels: { hint: "Hint under the cards (desktop)", steps: "Steps" },
      hints: { steps: "The six cards of the fan; each keeps its number and icon." },
      required: ["steps.description"],
    },
  },
  "home.pricing": {
    defaults: {
      label: "Pricing",
      heading: "Clear starting points, **scoped to your goals.**",
      text: "Three ways to work with us. Every engagement starts with a short discovery and is agreed in writing before any invoice.",
      plans: PLANS.map((p) => ({
        name: p.name,
        description: p.description,
        price: p.price,
        priceNote: p.priceNote,
        features: [...p.features],
        services: [...p.services],
        cta: p.cta,
        featured: Boolean(p.featured),
      })),
      recommendedLabel: "Recommended",
      priceLabel: "Starting price",
      includedLabel: "What’s included",
      scopeLabel: "Typical scope",
      noteLead: "Need something different?",
      note: "Monthly prices are the starting point for each plan, and scope and final pricing are confirmed in writing after discovery. If your project doesn’t fit a plan, tell us what you need.",
      customLabel: "Request a custom quote",
    },
    options: {
      labels: {
        label: "Small label above the heading",
        plans: "Plans",
        "plans.priceNote": "Price note",
        "plans.services": "Typical scope",
        "plans.cta": "Button label",
        recommendedLabel: "Badge on the highlighted plan",
        priceLabel: "Label under each price",
        includedLabel: "Features heading",
        scopeLabel: "Scope heading",
        noteLead: "Note, bold start",
        note: "Note",
        customLabel: "Note button label",
      },
      hints: {
        plans: "Prices are shown exactly as written. The middle plan is the highlighted one.",
        "plans.cta": INQUIRY,
        customLabel: INQUIRY,
      },
      required: ["plans.price", "plans.cta", "customLabel"],
    },
  },
};
