// Copy of the Web Development page's designed middle sections. List defaults come from
// src/lib/web-development.ts; components lay the stored items over the code items by position
// (overlay). The real website screenshots, the code editor, the wireframe and the architecture
// diagram are part of the design and stay in code. Imported by client components: plain data only.

import type { SectionCopy } from "./index";
import {
  CUSTOM_BUILD_FEATURES,
  PIPELINE_STAGES,
  RESPONSIVE_POINTS,
  TECH_AREAS,
  VERIFIED_STACK,
  WD_CAPABILITIES,
  WD_PROCESS,
  WEB_APP_LAYERS,
  WEB_APP_POINTS,
  WHY_NOVAROX_WD,
} from "@/lib/web-development";

const INQUIRY = "Opens the project inquiry form.";
const PHOTO = "Use a real, licensed photograph (record its source in docs/image-credits.md).";
const LABEL = "Small label above the heading";

export const WD_COPY: Record<string, SectionCopy> = {
  "wd.capabilities": {
    defaults: {
      label: "What we build",
      heading: "Digital Solutions Designed **Around Your Business.**",
      text: "Our web development services cover the four kinds of projects most businesses need — from a professional company website to a custom web application.",
      capabilities: WD_CAPABILITIES.map((c) => ({ title: c.title, description: c.description, highlights: [...c.highlights] })),
      noteLead: "Planning an online store? E-commerce development is a separate NovaroX service —",
      noteLinkLabel: "see our e-commerce development services",
      noteLinkHref: "/services/ecommerce-development",
      captionLabel: "Live NovaroX build ·",
    },
    options: {
      labels: {
        label: LABEL,
        capabilities: "Project types",
        noteLead: "Note under the list",
        noteLinkLabel: "Note link label",
        noteLinkHref: "Note link",
        captionLabel: "Preview caption",
      },
      hints: { capabilities: "Each type shows a real screenshot of a NovaroX build, which stays as designed." },
      required: ["capabilities.description", "noteLinkLabel", "noteLinkHref"],
    },
  },
  "wd.custom": {
    defaults: {
      label: "Custom website development",
      heading: "Websites Built Around **Your Vision.**",
      text: "Templates make every business look the same. Our custom website development starts with your content, your buyers and your brand — then builds the structure, interface and functionality around them. The same approach applies when we redesign or modernise an existing website.",
      features: CUSTOM_BUILD_FEATURES.map((f) => ({ title: f.title, copy: f.copy })),
    },
    options: {
      growable: ["features"],
      labels: { label: LABEL, features: "Features" },
      hints: { features: "The wireframe-to-website preview beside them stays as designed." },
      required: ["features.copy"],
    },
  },
  "wd.apps": {
    defaults: {
      label: "Web application development",
      heading: "Beyond Websites. **Into Powerful Web Applications.**",
      text: "Some ideas need more than pages. Custom web application development gives your users a place to sign in, submit, track and manage — directly in the browser, on any device, without installing anything. We plan the architecture first, so the application stays understandable as it grows.",
      points: [...WEB_APP_POINTS],
      ctaLabel: "Discuss a web application",
      layers: WEB_APP_LAYERS.map((l) => ({ layer: l.layer, role: l.role, details: [...l.details] })),
      caption: "Illustrative architecture — every application is planned around its own requirements.",
    },
    options: {
      growable: ["points"],
      labels: { label: LABEL, points: "Points", layers: "Architecture layers", "layers.layer": "Layer name", caption: "Diagram caption" },
      hints: { ctaLabel: INQUIRY },
      required: ["ctaLabel", "layers.role"],
    },
  },
  "wd.tech": {
    defaults: {
      label: "Frontend, backend & technology",
      heading: "The Technology Behind **Better Digital Experiences.**",
      text: "Good web development is invisible to visitors: pages load quickly, forms just work and data arrives where it should. Here is how the layers fit together.",
      areas: TECH_AREAS.map((a) => ({ title: a.title, summary: a.summary, capabilities: [...a.capabilities] })),
      stackLabel: "Technologies we work with",
      stack: [...VERIFIED_STACK],
      stackNote:
        "We recommend the stack for each project during discovery, based on your requirements and who will maintain the website.",
    },
    options: {
      growable: ["stack"],
      labels: { label: LABEL, areas: "Areas", stackLabel: "Technologies label", stack: "Technologies", stackNote: "Note under the technologies" },
      hints: {
        areas: "The illustrative code editor below the cards stays as designed.",
        stack: "Only list technologies NovaroX actually uses.",
      },
      required: ["areas.summary", "stackLabel"],
    },
  },
  "wd.responsive": {
    defaults: {
      label: "Responsive website development",
      heading: "One Experience. **Every Screen.**",
      text: "Most visitors will meet your website on a phone first. We build mobile-friendly, mobile-first websites that feel deliberate on every device — from a small phone to a wide desktop monitor.",
      points: RESPONSIVE_POINTS.map((p) => ({ title: p.title, copy: p.copy })),
    },
    options: {
      growable: ["points"],
      labels: { label: LABEL, points: "Points" },
      hints: { points: "The device preview above them uses real screenshots and stays as designed." },
      required: ["points.copy"],
    },
  },
  "wd.performance": {
    defaults: {
      label: "Performance & technical foundations",
      heading: "Built for Speed, Stability **and Search Visibility.**",
      text: "Speed, accessibility and technical SEO are decided by how a website is built. We treat them as part of development — not as an afterthought once the site is live.",
      stages: PIPELINE_STAGES.map((s) => ({ label: s.label, title: s.title, items: [...s.items] })),
      note: "We don’t publish made-up speed scores or promise search rankings. We build the technical foundations that help search engines and visitors, then measure your real website once it’s live.",
    },
    options: {
      labels: { label: LABEL, stages: "Stages", "stages.label": "Stage tag", note: "Note at the bottom" },
      hints: { note: "Don’t add speed scores or ranking promises that haven’t been measured." },
      required: ["stages.title"],
    },
  },
  "wd.process": {
    defaults: {
      label: "Development process",
      heading: "From First Idea **to Live Website.**",
      text: "Five clear stages, weekly visible progress and no black box — so you always know what is being built and what comes next.",
      stages: WD_PROCESS.map((s) => ({ title: s.title, description: s.description, outputs: [...s.outputs] })),
    },
    options: {
      labels: { label: LABEL, stages: "Stages" },
      required: ["stages.description"],
    },
  },
  "wd.why": {
    defaults: {
      label: "Why work with NovaroX",
      heading: "Thoughtful Design. **Reliable Development.**",
      text: "Design, development and [digital marketing](/services/digital-marketing) sit in one team at NovaroX, so the website you launch is built to support how your business actually finds and wins customers.",
      image: { src: "/images/services/web-development.jpg", alt: "Laptop on a desk showing HTML code in a dark-themed code editor" },
      caption: "Based in Lahore · Working with clients in Pakistan & worldwide",
      reasons: WHY_NOVAROX_WD.map((r) => ({ title: r.title, body: r.body })),
      primaryLabel: "Meet the NovaroX team",
      primaryHref: "/about",
      secondaryLabel: "Explore digital marketing services",
      secondaryHref: "/services/digital-marketing",
    },
    options: {
      growable: ["reasons"],
      labels: {
        label: LABEL,
        caption: "Image caption",
        reasons: "Reasons",
        primaryLabel: "First link label",
        primaryHref: "First link",
        secondaryLabel: "Second link label",
        secondaryHref: "Second link",
      },
      hints: { image: PHOTO },
      required: ["reasons.body", "primaryLabel", "primaryHref", "secondaryLabel", "secondaryHref"],
    },
  },
};
