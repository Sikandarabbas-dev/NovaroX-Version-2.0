import type { Article } from "../types";
import { BLOG_IMAGES } from "../images";

const CHECKED = "2026-12-06";

export const seoVsGoogleAds: Article = {
  slug: "seo-vs-google-ads-small-business",
  title: "SEO vs Google Ads: Which Should a Small Business Invest in First?",
  seoTitle: "SEO vs Google Ads: What Should a Small Business Do First?",
  description:
    "SEO or Google Ads first? A plain-English comparison of cost, speed and risk, built on Google's own documentation, with a decision guide for small businesses.",
  excerpt:
    "Paid clicks are fast but stop when the budget does; organic search is slower but compounds. Here is how to decide where your first marketing budget should go.",
  category: "digital-marketing",
  primaryKeyword: "seo vs google ads",
  secondaryKeywords: [
    "seo vs google ads which should you invest in first",
    "facebook ads vs google ads",
    "how much should a small business spend on digital marketing",
  ],
  market: "International",
  publishedAt: "2026-12-06",
  updatedAt: "2026-12-06",
  authorId: "editorial",
  cover: BLOG_IMAGES.seoCover,
  service: "dm",
  prompt: {
    title: "Not Sure Where to Spend First?",
    text: "NovaroX can review your goals and budget and recommend a realistic mix of search, ads and social.",
    cta: "Explore Digital Marketing",
  },
  editorsPick: true,
  intro: [
    "If you run a small business, someone has probably told you that you need SEO, and someone else has told you to just run Google Ads. Both can be right — they solve different problems on different timelines.",
    "This guide explains, in plain terms, how each channel actually works according to Google's own documentation, what each one costs you in money and time, and how to decide which to start with. There are no guaranteed results here, because no honest guide can offer them.",
  ],
  body: [
    { type: "h2", text: "The short answer" },
    {
      type: "p",
      text: "**If you need enquiries in the next few weeks, start with paid search. If you can wait several months and want traffic you don't pay for per click, invest in SEO.** Most businesses end up using both: ads to learn what converts and to fill the pipeline now, SEO to build an asset that keeps working when spend is paused.",
    },
    {
      type: "p",
      text: "The rest of this article explains why, so you can apply the reasoning to your own situation rather than trusting a rule of thumb.",
    },

    { type: "h2", text: "How Google Ads works, in plain terms" },
    {
      type: "p",
      text: "Google Ads is an auction. Each time someone searches, Google decides which ads are eligible to show and in what order — its help centre describes the ad auction as deciding \"first which ads are eligible to show, and second how they're ranked\" ([Google Ads Help](https://support.google.com/google-ads/answer/1722122)).",
    },
    {
      type: "p",
      text: "With the most common search campaigns you pay per click. You set a maximum cost-per-click bid — the most you are willing to pay for a click — and an average daily budget. Google calculates the budget on a daily basis and notes that spend will never exceed twice the average daily budget on a given day ([Choose your bid and budget](https://support.google.com/google-ads/answer/2375454)).",
    },
    {
      type: "h3",
      text: "What that means for a small business",
    },
    {
      type: "ul",
      items: [
        "**Speed:** a campaign can start showing as soon as it is approved, so you can test demand quickly.",
        "**Control:** you choose keywords, locations, schedules and budgets, and can pause at any time.",
        "**Dependency:** traffic is rented. When the campaign stops, the clicks stop.",
        "**Learning:** search-term reports show the exact queries people used — useful evidence for your SEO and your website copy.",
      ],
    },

    { type: "h2", text: "How SEO works, and why it takes time" },
    {
      type: "p",
      text: "Search engine optimisation is the work of making your site easier for search engines to crawl, understand and show for relevant searches — and more useful for the people who land on it. You cannot buy organic rankings: Google states that it \"never accepts money to include or rank sites\" in its results ([Google Search Central](https://developers.google.com/search/docs/fundamentals/do-i-need-seo)).",
    },
    {
      type: "p",
      text: "It is also slow by design. Google's SEO Starter Guide says some changes take effect in hours while \"others could take several months\", and suggests waiting a few weeks before judging whether a change helped ([SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)).",
    },
    { type: "image", image: BLOG_IMAGES.seoInline, caption: "Organic and paid search answer the same searcher on very different timelines." },
    {
      type: "h3",
      text: "What SEO involves for a typical small business",
    },
    {
      type: "ul",
      items: [
        "A fast, mobile-friendly site with clear page titles and descriptive headings.",
        "One focused page per service, written around the questions customers actually ask.",
        "Helpful articles that answer research-stage questions (like this one).",
        "For local businesses, an accurate [Google Business Profile](https://business.google.com/en-all/business-profile/) — which Google says is free to create.",
      ],
    },

    { type: "h2", text: "Side-by-side comparison" },
    {
      type: "table",
      caption: "SEO and Google Ads compared on the factors small businesses usually weigh",
      head: ["Factor", "Google Ads (paid search)", "SEO (organic search)"],
      rows: [
        ["How you pay", "Per click, within a budget you set", "In time, content and expertise — not per click"],
        ["Time to first traffic", "As soon as ads are approved and running", "Typically weeks to months"],
        ["When spending stops", "Ads stop showing", "Rankings can persist, but may decline without upkeep"],
        ["Control over position", "Influenced by bids and ad quality", "Not purchasable; earned through relevance and quality"],
        ["Best for", "Testing demand, launches, seasonal offers, urgent leads", "Long-term visibility, research-stage questions, trust"],
      ],
    },

    { type: "h2", text: "Which should you start with? Four common situations" },
    { type: "h3", text: "1. You need enquiries this month" },
    {
      type: "p",
      text: "Start with a small, tightly targeted search campaign on high-intent keywords — the phrases people use when they are ready to buy, such as a service plus your city. Send clicks to a specific landing page, not your homepage, and track enquiries from day one. Begin basic SEO hygiene in parallel so you are not dependent on ads forever.",
    },
    { type: "h3", text: "2. You're established and already get some traffic" },
    {
      type: "p",
      text: "SEO usually deserves priority. You have pages Google already knows about, so improving them — clearer service pages, better answers to common questions, faster load times — builds on an existing base. Use small ad tests to find which messages convert before you rewrite pages.",
    },
    { type: "h3", text: "3. You're a local, walk-in or call-in business" },
    {
      type: "p",
      text: "Before spending on either, make sure your Google Business Profile is complete and accurate. Google's guidelines ask businesses to \"reflect your business accurately\" — real name, address and categories ([Business Profile guidelines](https://support.google.com/business/answer/3038177)). Local ads can then fill gaps in quieter periods.",
    },
    { type: "h3", text: "4. You have almost no budget" },
    {
      type: "p",
      text: "Put your time into SEO fundamentals and your Business Profile, and ask existing customers for honest reviews. Paid search with a very small budget can still be useful as a short experiment to learn which keywords bring enquiries — but set a fixed test budget and end date in advance.",
    },

    {
      type: "callout",
      tone: "warning",
      title: "Be wary of guarantees",
      text: "Google's own advice on hiring an SEO is blunt: \"No one can guarantee a #1 ranking on Google.\" If a provider guarantees first place, Google suggests finding someone else ([source](https://developers.google.com/search/docs/fundamentals/do-i-need-seo)).",
    },

    { type: "h2", text: "Where do social media ads fit in?" },
    {
      type: "p",
      text: "A frequent follow-up question is Facebook ads vs Google Ads. The practical difference is intent. Search ads reach people who are already looking for something; social ads reach people based on who they are and what they engage with, before they search. Social works well for visual products, events and building awareness; search works well when people already know what they need. Many small businesses test one search campaign and one social campaign side by side and let their own enquiry data decide.",
    },

    { type: "h2", text: "A simple 90-day starting plan" },
    {
      type: "ol",
      items: [
        "**Weeks 1–2:** set up conversion tracking (form submissions, calls, WhatsApp clicks) so every channel is judged on enquiries, not clicks.",
        "**Weeks 1–4:** fix SEO basics — page titles, one page per service, mobile speed, Business Profile.",
        "**Weeks 3–8:** run a small search campaign on a handful of high-intent keywords with a dedicated landing page.",
        "**Weeks 6–12:** use the search-term report to find the questions people ask, and answer the best ones with helpful pages.",
        "**Week 12:** compare cost per enquiry by channel using your own data, then rebalance the budget.",
      ],
    },
    {
      type: "p",
      text: "This plan is a starting framework, not a promise of results — outcomes depend on your market, competition, offer and website.",
    },

    { type: "cta" },

    { type: "h2", text: "How to tell whether it's working" },
    {
      type: "p",
      text: "Judge both channels on the same measure: qualified enquiries and the cost to get each one. For ads, divide spend by enquiries. For SEO, count enquiries from organic search over time and weigh them against the time or fees invested. Clicks and impressions are useful diagnostics, but they don't pay the bills.",
    },
    {
      type: "p",
      text: "If you also need a site that converts the traffic you're paying for, read our guide to [choosing between WordPress and a custom website](/blogs/wordpress-vs-custom-website). And if you'd like a second opinion on your mix, see our [digital marketing services](/services/digital-marketing).",
    },
  ],
  sources: [
    { title: "Do you need an SEO?", publisher: "Google Search Central", url: "https://developers.google.com/search/docs/fundamentals/do-i-need-seo", accessed: CHECKED },
    { title: "SEO Starter Guide", publisher: "Google Search Central", url: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide", accessed: CHECKED },
    { title: "Choose your bid and budget", publisher: "Google Ads Help", url: "https://support.google.com/google-ads/answer/2375454", accessed: CHECKED },
    { title: "About Ad Rank", publisher: "Google Ads Help", url: "https://support.google.com/google-ads/answer/1722122", accessed: CHECKED },
    { title: "Guidelines for representing your business on Google", publisher: "Google Business Profile Help", url: "https://support.google.com/business/answer/3038177", accessed: CHECKED },
    { title: "Google Business Profile", publisher: "Google", url: "https://business.google.com/en-all/business-profile/", accessed: CHECKED },
  ],
  related: ["start-online-business-pakistan", "wordpress-vs-custom-website", "logo-vs-brand-identity"],
};
