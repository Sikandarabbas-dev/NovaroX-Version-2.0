// Copy of the E-commerce Development page's designed middle sections. List defaults come from
// src/lib/ecommerce-development.ts; components lay the stored items over the code items by
// position (overlay), so ids, icons and hotspots stay with their item. The demo store, product
// page, checkout phone, admin table and diagrams are illustrations and stay in code.
// Imported by client components: plain data only.

import type { SectionCopy } from "./index";
import {
  CATALOG_POINTS,
  CHECKOUT_STEPS,
  CUSTOM_STORE_FEATURES,
  EC_INTEGRATIONS,
  EC_PLATFORMS,
  EC_PROCESS,
  EC_SEO_POINTS,
  EC_SOLUTIONS,
  WHY_NOVAROX_EC,
} from "@/lib/ecommerce-development";

const LABEL = "Small label above the heading";
const DEMO = "The illustration beside it stays as designed.";

export const EC_COPY: Record<string, SectionCopy> = {
  "ec.solutions": {
    defaults: {
      label: "What we build",
      heading: "E-Commerce Solutions Built Around **How You Sell**",
      text: "Whether you sell to consumers, trade buyers or both, we build the online store your business model needs — or improve the one you already have.",
      solutions: EC_SOLUTIONS.map((s) => ({ title: s.title, description: s.description, points: [...s.points] })),
      note: "Need a business website rather than a store? See our [web development services](/services/web-development).",
    },
    options: {
      labels: { label: LABEL, solutions: "Store types", note: "Note under the cards" },
      hints: { solutions: "Each card keeps its illustration." },
      required: ["solutions.description"],
    },
  },
  "ec.custom": {
    defaults: {
      label: "Custom e-commerce website development",
      heading: "A Store That Looks and Sells **Like Your Brand**",
      text: "Custom e-commerce development means the store is designed around your products, customers and brand instead of squeezed into a template. We plan the catalog, design each key page and build a shopping experience that is clear on every screen — and structured so it can grow with your range.",
      features: CUSTOM_STORE_FEATURES.map((f) => ({ title: f.title, copy: f.copy })),
    },
    options: {
      labels: { label: LABEL, features: "Features" },
      hints: { features: "Each feature lights up its numbered spot on the demo product page." },
      required: ["features.copy"],
    },
  },
  "ec.platforms": {
    defaults: {
      label: "E-commerce platforms & technology",
      heading: "Shopify or Custom-Built? Choosing **the Right Platform**",
      text: "A hosted platform and a custom-built store solve different problems. We explain the trade-offs in plain language — cost, control, speed and upkeep — and recommend the option that fits your business rather than the one we prefer to build.",
      platforms: EC_PLATFORMS.map((p) => ({
        label: p.label,
        title: p.title,
        summary: p.summary,
        bestFor: [...p.bestFor],
        considerations: [...p.considerations],
      })),
      diagramLabel: "How the store fits together",
      fitLabel: "A good fit for",
      considerationsLabel: "Worth knowing",
      note: "Already selling on another platform, such as WooCommerce? We review your current store during discovery and tell you honestly whether it makes more sense to improve it, migrate it or rebuild it.",
    },
    options: {
      labels: {
        label: LABEL,
        platforms: "Platforms",
        "platforms.label": "Tab label",
        diagramLabel: "Diagram label",
        fitLabel: "“Good fit” heading",
        considerationsLabel: "“Worth knowing” heading",
        note: "Note at the bottom",
      },
      hints: { platforms: "The architecture diagram for each platform stays as designed." },
      required: ["platforms.label", "platforms.summary", "fitLabel", "considerationsLabel"],
    },
  },
  "ec.catalog": {
    defaults: {
      label: "Product catalog & store management",
      heading: "Product Catalogs That Stay **Easy to Manage**",
      text: "A good online store starts with well-organised product data. We structure your categories, products and variations so shoppers can find what they want — and set up the store admin so your team can add products, update prices and track stock without a developer.",
      points: CATALOG_POINTS.map((p) => ({ title: p.title, copy: p.copy })),
    },
    options: {
      growable: ["points"],
      labels: { label: LABEL, points: "Points" },
      hints: { points: DEMO },
      required: ["points.copy"],
    },
  },
  "ec.checkout": {
    defaults: {
      label: "Shopping cart, checkout & payments",
      heading: "A Checkout That Feels **Effortless**",
      text: "Checkout is where stores win or lose the sale. We keep every step short and clear — especially on mobile — and integrate the payment gateways and methods available for your platform and market.",
      steps: CHECKOUT_STEPS.map((s) => ({ label: s.label, title: s.title, copy: s.copy })),
    },
    options: {
      labels: { label: LABEL, steps: "Checkout steps", "steps.label": "Step tag" },
      hints: { steps: "Each step shows its example screen on the phone, which stays as designed." },
      required: ["steps.copy"],
    },
  },
  "ec.responsive": {
    defaults: {
      label: "Responsive e-commerce development",
      heading: "Built for Shoppers on **Every Screen**",
      text: "Many customers will discover, compare and buy from your store on a phone. We design each layout deliberately — the same store, adapted to the way people shop on desktop, tablet and mobile.",
      points: [
        { title: "Mobile shopping first", copy: "Thumb-friendly navigation, two-column product grids and a cart that is always one tap away." },
        { title: "Tablet that isn't an afterthought", copy: "Layouts that use the extra space for larger product imagery and easier browsing." },
        { title: "Desktop built for browsing", copy: "Full navigation, search and denser grids for shoppers comparing products." },
      ],
    },
    options: {
      growable: ["points"],
      labels: { label: LABEL, points: "Points" },
      hints: { points: "The demo store on three screens above them stays as designed." },
      required: ["points.copy"],
    },
  },
  "ec.seo": {
    defaults: {
      label: "E-commerce SEO & technical foundations",
      heading: "E-Commerce SEO **Built Into the Store**",
      text: "Search engines need to crawl, understand and trust thousands of product and category pages. We build those technical foundations into the store from day one, so your products have a fair chance to be found.",
      points: EC_SEO_POINTS.map((p) => ({ title: p.title, copy: p.copy })),
      includedTitle: "Included in the build",
      includedText: "Technical SEO set-up: structure, metadata, schema, speed, sitemaps and indexing rules.",
      ongoingTitle: "Ongoing growth",
      ongoingText: "Content, keyword targeting and campaigns are a separate, ongoing service.",
      ongoingLinkLabel: "Digital marketing & SEO services",
      ongoingLinkHref: "/services/digital-marketing",
      disclaimer:
        "No developer or agency can guarantee rankings, traffic or sales — search results depend on competition, content and ongoing work. What we can do is make sure your store is technically ready to compete.",
    },
    options: {
      growable: ["points"],
      labels: {
        label: LABEL,
        points: "Points",
        includedTitle: "First card title",
        includedText: "First card text",
        ongoingTitle: "Second card title",
        ongoingText: "Second card text",
        ongoingLinkLabel: "Second card link label",
        ongoingLinkHref: "Second card link",
        disclaimer: "Note at the bottom",
      },
      hints: { disclaimer: "Don’t promise rankings, traffic or sales." },
      required: ["points.copy", "ongoingLinkLabel", "ongoingLinkHref"],
    },
  },
  "ec.integrations": {
    defaults: {
      label: "E-commerce integrations & automation",
      heading: "Connected to the **Tools You Run On**",
      text: "An online store rarely works alone. We connect it to the services behind every order — so payments, stock, customers and notifications stay in step without copy-and-paste. Integrations are scoped per project and depend on your platform and the providers you already use.",
      integrations: EC_INTEGRATIONS.map((i) => ({ label: i.label, copy: i.copy })),
      hubTitle: "Your store",
      hubText: "orders · products · customers",
    },
    options: {
      labels: { label: LABEL, integrations: "Integrations", "integrations.label": "Name", hubTitle: "Diagram centre title", hubText: "Diagram centre text" },
      hints: { integrations: "Each keeps its icon and place in the diagram." },
      required: ["integrations.copy", "hubTitle"],
    },
  },
  "ec.process": {
    defaults: {
      label: "E-commerce development process",
      heading: "From First Brief to **First Order**",
      text: "Six clear stages — tracked like an order, so you always know where your store is, what’s been delivered and what comes next.",
      trackingLabel: "Tracking:",
      trackingName: "your online store",
      badge: "Weekly progress updates",
      outputLabel: "Delivers:",
      stages: EC_PROCESS.map((s) => ({ title: s.title, copy: s.copy, output: s.output })),
    },
    options: {
      labels: {
        label: LABEL,
        trackingLabel: "Tracker label",
        trackingName: "Tracker name",
        badge: "Tracker badge",
        outputLabel: "Deliverable label",
        stages: "Stages",
        "stages.output": "Deliverable",
      },
      required: ["stages.copy", "outputLabel"],
    },
  },
  "ec.why": {
    defaults: {
      label: "Why NovaroX",
      heading: "Why Businesses Choose NovaroX for **E-Commerce Development**",
      text: "We combine design, development and marketing in one team, so your store is built with how it will be found, sold and run in mind. Learn more [about NovaroX](/about) and the people behind it.",
      receiptTitle: "What’s included",
      receiptTag: "Every store build",
      reasons: WHY_NOVAROX_EC.map((w) => ({ title: w.title, copy: w.copy })),
      footerLabel: "After launch",
      footerValue: "30-day hypercare + handover docs",
    },
    options: {
      growable: ["reasons"],
      labels: {
        label: LABEL,
        receiptTitle: "List title",
        receiptTag: "List tag",
        reasons: "Included items",
        footerLabel: "Last line label",
        footerValue: "Last line value",
      },
      required: ["reasons.copy"],
    },
  },
};
