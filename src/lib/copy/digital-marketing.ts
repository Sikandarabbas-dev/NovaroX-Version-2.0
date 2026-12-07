// Copy of the Digital Marketing page's designed middle sections. List defaults come from
// src/lib/digital-marketing.ts; components lay the stored items over the code items by position
// (overlay), so anchors, numbers and glyphs stay with their item. The illustrative dashboards
// (performance telemetry, platform stages, SEO system view) are part of the design and stay in code.
// Imported by client components too: keep it plain data.

import type { SectionCopy } from "./index";
import {
  DM_PROCESS,
  DM_SERVICES,
  PAID_PLATFORMS,
  PERFORMANCE_PILLARS,
  SEO_CAPABILITIES,
  SOCIAL_PILLARS,
  WHY_NOVAROX,
} from "@/lib/digital-marketing";

const INQUIRY = "Opens the project inquiry form.";
const PHOTO = "Use a real, licensed photograph (record its source in docs/image-credits.md).";
const LABEL = "Small label above the heading";

export const DM_COPY: Record<string, SectionCopy> = {
  "dm.intro": {
    defaults: {
      label: "Connected online marketing",
      heading: "A Smarter Approach to **Digital Marketing.**",
      paragraphs: [
        "Effective digital marketing services do more than buy clicks or publish posts on a schedule. As a digital marketing agency built alongside web engineering and AI systems, NovaroX connects how prospects discover your brand, evaluate your offer and convert on your site.",
        "When paid advertising, search engine optimization, social media marketing and analytics are managed in separate silos, messaging fragments and budgets leak. Integrating these online marketing channels under one roadmap creates clearer data, stronger creative feedback loops and steadier customer acquisition.",
        "Whether you are scaling a business in Pakistan or seeking reliable digital marketing solutions for international markets, our focus remains constant: reach the right audience, align every landing experience and measure what actually moves your business forward.",
      ],
      points: [
        {
          label: "Paid Demand & Organic Visibility",
          copy: "Google Ads and paid social capture immediate intent and test offers rapidly, while SEO compounds durable search visibility over time.",
        },
        {
          label: "Social Presence & Conversion Measurement",
          copy: "Consistent social storytelling builds familiarity and trust, backed by clean analytics tracking so every channel is evaluated against real pipeline.",
        },
        {
          label: "Local Nuance, International Execution",
          copy: "Operating from Lahore, Pakistan, we craft online marketing strategies tailored for domestic growth as well as remote international businesses.",
        },
      ],
      primaryLabel: "About NovaroX Studio",
      primaryHref: "/about",
      secondaryLabel: "Discuss your channel mix",
      secondaryHref: "/contact#inquiry-form",
      image: {
        src: "/images/services/dm-editorial-strategy.jpg",
        alt: "Minimalist dark navy strategy studio table with matte black notebooks and brushed aluminum geometric tools lit by warm amber and cool ice-blue lighting",
      },
      cardTag: "Pakistan Studio · Global Delivery",
      cardMeta: "Strategy · Paid · SEO · Social",
      cardText: "One growth roadmap connecting discovery, intent **and conversion.**",
    },
    options: {
      growable: ["points"],
      labels: {
        label: LABEL,
        points: "Key points",
        "points.label": "Title",
        primaryLabel: "First link label",
        primaryHref: "First link",
        secondaryLabel: "Second link label",
        secondaryHref: "Second link",
        cardTag: "Image card label",
        cardMeta: "Image card tags",
        cardText: "Image card text",
      },
      hints: { image: PHOTO },
      accent: ["cardText"],
      required: ["primaryLabel", "primaryHref", "secondaryLabel", "secondaryHref", "points.copy"],
    },
  },
  "dm.services": {
    defaults: {
      label: "Our digital marketing services",
      heading: "Everything Your Brand Needs to **Grow Digitally.**",
      text: "Six focused disciplines designed to work independently or as one connected acquisition and visibility engine. Select any discipline to jump straight to its details.",
      linkPrefix: "Explore",
      services: DM_SERVICES.map((s) => ({ title: s.title, subtitle: s.subtitle, description: s.description, tags: [...s.tags] })),
    },
    options: {
      labels: { label: LABEL, linkPrefix: "Card link, first word", services: "Service cards" },
      hints: { services: "Each card jumps to its section further down the page." },
      required: ["linkPrefix", "services.description"],
    },
  },
  "dm.performance": {
    defaults: {
      eyebrow: "01 · Performance Marketing",
      heading: "Marketing Built Around **Meaningful Performance.**",
      text: "As a performance marketing agency, our paid media management and digital advertising campaign management focus on commercial accountability. Every campaign begins with audience research, clean conversion tracking and landing page alignment before spend scales.",
      pillars: PERFORMANCE_PILLARS.map((p) => ({ title: p.title, detail: p.detail })),
      ctaLabel: "Plan a performance marketing campaign",
    },
    options: {
      labels: { pillars: "Pillars" },
      hints: { ctaLabel: INQUIRY, pillars: "The dashboard beside them is an illustration and stays as designed." },
      required: ["ctaLabel", "pillars.detail"],
    },
  },
  "dm.paid": {
    defaults: {
      label: "Paid acquisition channels",
      heading: "Reach Your Audience on the **Right Platforms.**",
      text: "Each paid media platform plays a distinct role in buyer discovery and demand capture. Explore how we structure Meta Ads, Google Ads and TikTok Ads without wasting spend.",
      platforms: PAID_PLATFORMS.map((p) => ({
        name: p.name,
        shortLabel: p.shortLabel,
        eyebrow: p.eyebrow,
        headline: p.headline,
        summary: p.summary,
        capabilities: [...p.capabilities],
        bestFor: p.bestFor,
      })),
      bestForLabel: "Best suited for:",
      askPrefix: "Ask about",
    },
    options: {
      labels: {
        label: LABEL,
        platforms: "Platforms",
        "platforms.shortLabel": "Tab label",
        "platforms.eyebrow": "Small label",
        bestForLabel: "“Best suited for” label",
        askPrefix: "Card link, first words",
      },
      hints: { askPrefix: INQUIRY, platforms: "The animated platform stage above the cards is an illustration and stays as designed." },
      required: ["bestForLabel", "askPrefix", "platforms.shortLabel", "platforms.summary"],
    },
  },
  "dm.seo": {
    defaults: {
      label: "05 · SEO & Organic Visibility",
      heading: "Build Visibility That Lasts **Beyond Paid Campaigns.**",
      text: "Paid campaigns capture demand today; search engine optimization builds durable discovery for every month that follows. Our SEO services combine technical SEO, keyword research, search intent analysis, on-page SEO, content optimization and clean website structure to help search engines and buyers find your business naturally.",
      capabilities: SEO_CAPABILITIES.map((c) => ({ title: c.title, copy: c.copy })),
      localTitle: "Local SEO Services",
      localText:
        "Built for city and regional intent — strengthening visibility for searches in Lahore, across Pakistan and local service areas through location relevance, structured entity signals and local landing pages.",
      globalTitle: "International SEO Services",
      globalText:
        "Built for cross-border commercial reach — aligning URL architecture, canonical clarity, semantic topic depth and buyer terminology for markets across the US, UK, UAE, Canada and Australia.",
      note: "No fabricated ranking promises — clean technical & content fundamentals.",
      ctaLabel: "Request an SEO review",
    },
    options: {
      labels: {
        label: LABEL,
        capabilities: "Capabilities",
        localTitle: "Local SEO title",
        localText: "Local SEO text",
        globalTitle: "International SEO title",
        globalText: "International SEO text",
        note: "Note beside the button",
      },
      hints: { ctaLabel: INQUIRY, capabilities: "The SEO system view beside them is an illustration and stays as designed." },
      required: ["ctaLabel", "capabilities.copy", "localTitle", "globalTitle"],
    },
  },
  "dm.social": {
    defaults: {
      eyebrow: "06 · Social Media Marketing",
      heading: "Turn Your Social Presence Into a **Brand Experience.**",
      text: "As a social media marketing agency, we help businesses move beyond inconsistent posting. Our social media marketing services and social media management services combine clear social media strategy, content calendars, creative direction, audience engagement and coordinated campaign reviews.",
      pillars: SOCIAL_PILLARS.map((p) => ({ title: p.title, copy: p.copy })),
      ctaLabel: "Build your social media strategy",
      image: {
        src: "/images/services/dm-social-studio.jpg",
        alt: "Minimalist studio composition with a crystal glass prism and camera lens on layered navy and soft ice-blue surfaces lit by warm orange light",
      },
      facts: [
        { label: "Direction", value: "Brand Voice" },
        { label: "Cadence", value: "Monthly Calendar" },
        { label: "Alignment", value: "Paid + Organic" },
      ],
      cardTag: "Editorial Cadence",
      cardText: "Structured content planning, visual craft and campaign reviews — without generic filler posts.",
    },
    options: {
      labels: { pillars: "Pillars", facts: "Facts under the image", cardTag: "Floating card label", cardText: "Floating card text" },
      hints: { ctaLabel: INQUIRY, image: PHOTO },
      required: ["ctaLabel", "pillars.copy"],
    },
  },
  "dm.process": {
    defaults: {
      label: "How our digital marketing process works",
      heading: "A Clear Strategy. **A Smarter Execution.**",
      text: "Four disciplined stages guide every local and international engagement — from initial discovery to measured optimization.",
      steps: DM_PROCESS.map((s) => ({ title: s.title, subtitle: s.subtitle, description: s.description, deliverables: [...s.deliverables] })),
    },
    options: {
      labels: { label: LABEL, steps: "Stages" },
      hints: { steps: "Four stages along the scroll progress bar." },
      required: ["steps.description"],
    },
  },
  "dm.why": {
    defaults: {
      label: "Why work with NovaroX",
      heading: "One Connected Strategy. **Multiple Growth Channels.**",
      text: "Most agencies hand paid ads to one vendor, SEO to another and web updates to a third. At NovaroX, strategy, creative, development and analytics work inside one studio so your channels reinforce one another.",
      cardTag: "Built for Clarity",
      cardText: "Direct collaboration with the strategists, designers and engineers doing the work.",
      primaryLabel: "Meet our studio",
      primaryHref: "/about",
      secondaryLabel: "Start a conversation",
      secondaryHref: "/contact#inquiry-form",
      reasons: WHY_NOVAROX.map((r) => ({ title: r.title, body: r.body })),
    },
    options: {
      labels: {
        label: LABEL,
        cardTag: "Card label",
        cardText: "Card text",
        primaryLabel: "First link label",
        primaryHref: "First link",
        secondaryLabel: "Second link label",
        secondaryHref: "Second link",
        reasons: "Reasons",
      },
      required: ["primaryLabel", "primaryHref", "secondaryLabel", "secondaryHref", "reasons.body"],
    },
  },
};
