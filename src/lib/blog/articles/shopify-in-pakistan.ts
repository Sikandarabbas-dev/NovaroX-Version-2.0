import type { Article } from "../types";
import { BLOG_IMAGES } from "../images";

const CHECKED = "2026-12-06";

export const shopifyInPakistan: Article = {
  slug: "shopify-in-pakistan-payments-cod",
  title: "Shopify in Pakistan: Payment Gateways, Cash on Delivery and What to Check Before You Launch",
  seoTitle: "Shopify in Pakistan: Payments, COD and Launch Checklist",
  description:
    "Shopify Payments isn't available in Pakistan. How Pakistani stores take payment instead: third-party gateways, cash on delivery and bank transfer.",
  excerpt:
    "Shopify Payments isn't offered in Pakistan, so local stores rely on third-party gateways and manual methods like cash on delivery. Here's what that means in practice.",
  category: "ecommerce",
  primaryKeyword: "shopify in pakistan",
  secondaryKeywords: [
    "shopify payment gateway pakistan",
    "shopify payment methods in pakistan",
    "shopify charges in pakistan",
    "cash on delivery",
  ],
  market: "Pakistan",
  publishedAt: "2026-12-06",
  updatedAt: "2026-12-06",
  authorId: "editorial",
  cover: BLOG_IMAGES.shopifyCover,
  service: "ec",
  prompt: {
    title: "Planning an Online Store?",
    text: "NovaroX designs and builds Shopify and custom stores, including payments, delivery and order flows.",
    cta: "Explore E-Commerce Development",
  },
  editorsPick: true,
  intro: [
    "Shopify is one of the most searched e-commerce platforms among Pakistani founders — and one of the most common questions is how to actually get paid. The short version: Shopify's own payment processor isn't available in Pakistan, so you need another route.",
    "This guide explains, based on Shopify's help centre, which payment options exist for a store run from Pakistan, how cash on delivery works inside Shopify, which fees to look out for, and what to check before launch. Availability of specific providers changes, so treat this as a map and confirm details in your own Shopify admin.",
  ],
  body: [
    { type: "h2", text: "Is Shopify Payments available in Pakistan?" },
    {
      type: "p",
      text: "No. Pakistan is not on Shopify's list of countries where Shopify Payments is available. Shopify's guidance is that if your country isn't listed, \"you need to use a third-party payment provider\" ([Shopify Help Center](https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries)).",
    },
    {
      type: "p",
      text: "That leaves three practical routes, which most stores combine: a third-party card or wallet gateway, cash on delivery, and bank transfer.",
    },

    { type: "h2", text: "Your three payment routes" },
    {
      type: "table",
      caption: "Payment routes for a Shopify store run from Pakistan",
      head: ["Route", "How it works", "Fees to check"],
      rows: [
        ["Third-party gateway", "A provider other than Shopify Payments processes cards or wallets at checkout", "The provider's own fees plus Shopify's third-party transaction fee"],
        ["Cash on delivery (COD)", "A manual payment method; the courier collects cash and the order is marked paid later", "Courier COD charges; no Shopify third-party transaction fee"],
        ["Bank transfer", "A manual method with your account details or Raast ID in the instructions", "Bank charges, if any; no Shopify third-party transaction fee"],
      ],
    },

    { type: "h3", text: "1. Third-party payment gateways" },
    {
      type: "p",
      text: "Shopify integrates with over 100 third-party providers worldwide ([Shopify Help Center](https://help.shopify.com/en/manual/payments/third-party-providers)). Which ones you can activate depends on your business's country, entity type and the provider's own approval. Open **Settings → Payments** in your admin to see the options offered for your store, then apply directly with the provider.",
    },
    {
      type: "p",
      text: "Budget for two layers of cost. The gateway charges its own processing fee, and Shopify states that \"third-party transaction fees apply to all transactions processed through third-party and alternate payment gateways\". The rate depends on your Shopify plan — check the current [Shopify pricing page](https://www.shopify.com/pk/pricing) rather than relying on figures quoted in forums.",
    },
    {
      type: "callout",
      tone: "note",
      title: "Approval is not automatic",
      text: "Gateways run their own checks on business documents, bank accounts and the products you sell. Start the application early, and keep COD and bank transfer live in case approval takes longer than planned.",
    },

    { type: "h3", text: "2. Cash on delivery" },
    {
      type: "p",
      text: "Shopify supports manual payment methods, and lists cash on delivery alongside money orders and bank transfers as common types ([Shopify Help Center](https://help.shopify.com/en/manual/payments/manual-payments)). COD orders arrive as unpaid; once the courier collects the cash, you mark the order as paid on the order details page. Shopify notes you aren't charged third-party transaction fees for manual payments.",
    },
    { type: "image", image: BLOG_IMAGES.shopifyInline, caption: "With COD, fulfilment and courier remittances become part of your payment process." },
    {
      type: "p",
      text: "COD is familiar to many shoppers, but it moves risk onto the store: refused parcels, return shipping and delayed courier remittances. A few habits help:",
    },
    {
      type: "ul",
      items: [
        "**Confirm before dispatch.** A quick WhatsApp or phone confirmation of address and order reduces failed deliveries.",
        "**Show the total clearly** — product, delivery and any COD charge — before the order is placed.",
        "**Publish a plain returns and refusal policy** and link it from checkout.",
        "**Reconcile weekly.** Match courier remittance reports to orders, then mark them as paid so your reports stay accurate.",
        "**Offer a prepaid option alongside COD** for customers who prefer it.",
      ],
    },

    { type: "h3", text: "3. Bank transfer, including Raast" },
    {
      type: "p",
      text: "A bank-transfer method lets you add payment instructions to checkout — your account title, IBAN or Raast ID. Raast is the State Bank of Pakistan's instant payment system; a Raast ID is currently a mobile number linked to a bank account, and the SBP's FAQs state that there are currently no charges on Raast transactions ([SBP Raast FAQs](https://www.sbp.org.pk/faqs/faqs-raast-person-to-person-p2p)). Because transfers are manual, you need a routine for matching incoming payments to orders before you ship.",
    },

    { type: "h2", text: "What about \"Shopify charges in Pakistan\"?" },
    {
      type: "p",
      text: "Your running costs typically include the Shopify subscription, any paid apps and theme, third-party transaction fees on gateway payments, the gateway's own fees, and courier charges. Plan prices and fees change, so we don't reproduce them here: compare them on Shopify's pricing page for your region and in each provider's published rate card.",
    },

    { type: "h2", text: "Pre-launch checklist" },
    {
      type: "ol",
      items: [
        "Decide your payment mix: at least one prepaid option plus COD, if your customers expect it.",
        "Apply to a third-party gateway early and test a live transaction once approved.",
        "Set up manual methods with clear instructions (who to pay, what reference to use).",
        "Choose a courier, agree COD remittance timelines, and test a delivery to yourself.",
        "Write shipping, returns, refund and privacy policies that match how you actually operate.",
        "Check product pages on a mid-range mobile phone on mobile data — that's how many of your customers will shop.",
        "Set up analytics and order notifications, including WhatsApp confirmations if you use them.",
      ],
    },

    { type: "cta" },

    { type: "h2", text: "Shopify or WooCommerce?" },
    {
      type: "p",
      text: "If you'd rather own your hosting and use WordPress, WooCommerce is the common alternative; it uses the same idea of gateways plus manual methods. The trade-offs mirror those in our guide to [WordPress vs a custom website](/blogs/wordpress-vs-custom-website). Starting a business from scratch? Our [step-by-step guide to starting an online business in Pakistan](/blogs/start-online-business-pakistan) covers registration and tax first.",
    },
    {
      type: "p",
      text: "If you'd like help planning payments, delivery flows and store design, see our [e-commerce development services](/services/ecommerce-development).",
    },
  ],
  sources: [
    { title: "Supported countries and regions for Shopify Payments", publisher: "Shopify Help Center", url: "https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries", accessed: CHECKED },
    { title: "Manual payment methods", publisher: "Shopify Help Center", url: "https://help.shopify.com/en/manual/payments/manual-payments", accessed: CHECKED },
    { title: "Third-party payment providers", publisher: "Shopify Help Center", url: "https://help.shopify.com/en/manual/payments/third-party-providers", accessed: CHECKED },
    { title: "Raast Person-to-Person FAQs", publisher: "State Bank of Pakistan", url: "https://www.sbp.org.pk/faqs/faqs-raast-person-to-person-p2p", accessed: CHECKED },
  ],
  related: ["start-online-business-pakistan", "wordpress-vs-custom-website", "whatsapp-chatbot-for-business"],
};
