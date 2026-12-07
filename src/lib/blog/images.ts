// Licence-verified photographs used by NovaroX Insights. Every entry is also recorded in
// docs/image-credits.md ("Blog" section). Unsplash License: free to use, no permission needed.
import type { BlogImage } from "./types";

const UNSPLASH = { licence: "Unsplash License", licenceUrl: "https://unsplash.com/license" };
const COVER = { width: 1600, height: 900 };
const INLINE = { width: 1440, height: 810 };

const credit = (creator: string, handle: string, photo: string) => ({
  creator,
  creatorUrl: `https://unsplash.com/@${handle}`,
  sourceUrl: `https://unsplash.com/photos/${photo}`,
  ...UNSPLASH,
});

export const BLOG_IMAGES = {
  seoCover: {
    src: "/images/blog/google-search-on-laptop.webp",
    alt: "Person at a laptop with the Google search page open, a white coffee mug beside the keyboard",
    ...COVER,
    credit: credit("SumUp", "sumup", "KqiykWgHBtQ"),
  },
  seoInline: {
    src: "/images/blog/laptop-analytics-dashboard.webp",
    alt: "Hands typing on a laptop showing a search performance chart",
    ...INLINE,
    credit: credit("Myriam Jessier", "mjessier", "VCtI-0qlVgA"),
  },
  wpCover: {
    src: "/images/blog/developer-working-on-website.webp",
    alt: "Developer working at a desk with two screens showing code and a website layout",
    ...COVER,
    credit: credit("Campaign Creators", "campaign_creators", "iEiUITs149M"),
  },
  wpInline: {
    src: "/images/blog/hand-sketching-website-wireframes.webp",
    alt: "Hand sketching mobile and web page wireframes with a pen on paper",
    ...INLINE,
    credit: credit("Amélie Mourichon", "amayli", "sv8oOQaUb-o"),
  },
  shopifyCover: {
    src: "/images/blog/packing-online-order-box.webp",
    alt: "Person packing a cardboard box at a work table in a small studio",
    ...COVER,
    credit: credit("Bench Accounting", "benchaccounting", "MGaFENpDCsw"),
  },
  shopifyInline: {
    src: "/images/blog/delivery-rider-on-scooter.webp",
    alt: "Delivery rider on a scooter with a delivery box, passing a stone wall",
    ...INLINE,
    credit: credit("Lucian Alexe", "lucian_alexe", "afDu-GuxjjM"),
  },
  waCover: {
    src: "/images/blog/smartphone-whatsapp-logo.webp",
    alt: "Smartphone showing the WhatsApp logo on its screen, lying on a blue surface",
    ...COVER,
    credit: credit("Mourizal Zativa", "mourimoto", "bNBl5cHclMA"),
  },
  waInline: {
    src: "/images/blog/support-agents-with-headsets.webp",
    alt: "Customer support agents wearing headsets in a shared workspace",
    ...INLINE,
    credit: credit("Charanjeet Dhiman", "charanjeet_dhiman", "mHusyBu4bxM"),
  },
  brandCover: {
    src: "/images/blog/brand-identity-stationery-set.webp",
    alt: "Branded notebooks, stickers and pens in matching teal and black colours on a wooden table",
    ...COVER,
    credit: credit("Slidebean", "slidebean", "y1efzWi1XYU"),
  },
  brandInline: {
    src: "/images/blog/choosing-colour-swatches.webp",
    alt: "Hands sorting through fanned-out paper colour swatches on a table",
    ...INLINE,
    credit: credit("Helena Lopes", "helenalopesph", "KBuWq5B6R9E"),
  },
  aiCover: {
    src: "/images/blog/phone-showing-ai-assistant.webp",
    alt: "Hand holding a smartphone with an AI chat assistant open, green leaves in the background",
    ...COVER,
    credit: credit("Solen Feyissa", "solenfeyissa", "Aj7cDaR6QXs"),
  },
  aiInline: {
    src: "/images/blog/team-discussing-around-laptop.webp",
    alt: "Colleagues gesturing during a discussion at a table with an open laptop",
    ...INLINE,
    credit: credit("Headway", "headwayio", "5QgIuuBxKwM"),
  },
  startCover: {
    src: "/images/blog/street-food-vendor-at-work.webp",
    alt: "Street food vendor preparing bread at a roadside stall while customers wait nearby",
    ...COVER,
    credit: credit("LumenSoft Technologies", "candelarms", "PJApHlAUSJI"),
  },
  startInline: {
    src: "/images/blog/laptop-phone-notebook-desk.webp",
    alt: "Laptop, smartphone, open notebook and a cup of coffee on a desk",
    ...INLINE,
    credit: credit("Unsplash", "unsplash", "NuFUbftUu_s"),
  },
} satisfies Record<string, BlogImage>;
