// The seven NovaroX Insights articles as written in code. They are imported once into the CMS
// (CMS → Blog) with the same slugs, and remain the fallback when no database is configured.
import type { Article, Author, BlogCategoryId } from "./types";
import { startOnlineBusinessPakistan } from "./articles/start-online-business-pakistan";
import { seoVsGoogleAds } from "./articles/seo-vs-google-ads";
import { wordpressVsCustom } from "./articles/wordpress-vs-custom-website";
import { shopifyInPakistan } from "./articles/shopify-in-pakistan";
import { whatsappChatbot } from "./articles/whatsapp-chatbot";
import { logoVsBrandIdentity } from "./articles/logo-vs-brand-identity";
import { readyMadeVsCustomAi } from "./articles/ready-made-vs-custom-ai";

export const CATEGORIES: { id: BlogCategoryId; label: string }[] = [
  { id: "digital-marketing", label: "Digital Marketing" },
  { id: "web-development", label: "Web Development" },
  { id: "ecommerce", label: "E-Commerce" },
  { id: "artificial-intelligence", label: "Artificial Intelligence" },
  { id: "graphic-design", label: "Graphic Design & Branding" },
  { id: "business-technology", label: "Business & Technology" },
];

export const AUTHORS: Record<string, Author> = {
  editorial: {
    id: "editorial",
    name: "NovaroX Editorial Team",
    kind: "Organization",
    bio: "The NovaroX Editorial Team publishes practical guides on digital marketing, websites, e-commerce, design and AI for businesses in Pakistan and around the world. NovaroX Digital is a digital agency based in Lahore.",
  },
};

// Newest first. Equal dates keep this order.
export const SEED_ARTICLES: Article[] = [
  startOnlineBusinessPakistan,
  seoVsGoogleAds,
  wordpressVsCustom,
  shopifyInPakistan,
  whatsappChatbot,
  logoVsBrandIdentity,
  readyMadeVsCustomAi,
];
