import type { Article } from "../types";
import { BLOG_IMAGES } from "../images";

const CHECKED = "2026-12-06";

export const whatsappChatbot: Article = {
  slug: "whatsapp-chatbot-for-business",
  title: "WhatsApp Chatbots for Business: How They Work, What They Cost and the Rules to Follow",
  seoTitle: "WhatsApp Chatbot for Business: How It Works & Costs",
  description:
    "How WhatsApp chatbots work for businesses: Business app vs Platform, opt-in rules, the 24-hour window, Meta's per-message pricing and when to hand over to a human.",
  excerpt:
    "Before you automate customer chats on WhatsApp, understand the app-vs-platform difference, Meta's opt-in rules, the 24-hour window and how per-message pricing works.",
  category: "artificial-intelligence",
  primaryKeyword: "whatsapp chatbot for business",
  secondaryKeywords: [
    "whatsapp chatbot for business price",
    "whatsapp ai chatbot for business",
    "whatsapp business api",
    "how to use ai in business whatsapp",
  ],
  market: "Pakistan & International",
  publishedAt: "2026-12-06",
  updatedAt: "2026-12-06",
  authorId: "editorial",
  cover: BLOG_IMAGES.waCover,
  service: "aia",
  prompt: {
    title: "Drowning in Customer Messages?",
    text: "NovaroX builds WhatsApp and website automations that answer routine questions and hand complex ones to your team.",
    cta: "Explore AI Automation",
  },
  intro: [
    "For many businesses — especially in Pakistan, where customers often prefer to message rather than call or email — WhatsApp has quietly become the main customer-service channel. When messages pile up, a chatbot looks like the obvious answer.",
    "It can be, but WhatsApp automation comes with specific rules and a pricing model that changed during 2025 and 2026. This guide explains how it works today, based on Meta's own documentation, so you can plan a bot that customers find useful and that stays within the rules.",
  ],
  body: [
    { type: "h2", text: "WhatsApp Business app vs WhatsApp Business Platform" },
    {
      type: "p",
      text: "There are two different products, and the choice determines what you can automate.",
    },
    {
      type: "table",
      caption: "The two WhatsApp business products compared",
      head: ["", "WhatsApp Business app", "WhatsApp Business Platform (API)"],
      rows: [
        ["Built for", "Small businesses managing chats from a phone or desktop", "Businesses integrating WhatsApp into their own systems"],
        ["Cost", "Free to download", "Per-message pricing set by Meta, plus any provider fees"],
        ["Automation", "Greeting and away messages, quick replies, and Meta's own AI features", "Custom bots and integrations with your CRM, store or booking system"],
        ["Access", "Download from the app stores", "Direct integration or through a Meta business partner"],
      ],
    },
    {
      type: "p",
      text: "Sources: Meta's [Business app](https://whatsappbusiness.com/products/business-app/) and [Business Platform](https://whatsappbusiness.com/products/business-platform/) pages. If you only need instant replies to common questions and a few team members answering, the app may be enough. A custom chatbot connected to your systems needs the Platform.",
    },

    { type: "h2", text: "The rules that shape every WhatsApp bot" },
    { type: "h3", text: "1. You need opt-in before messaging people" },
    {
      type: "p",
      text: "Meta states plainly: \"Businesses are required to obtain opt-in before messaging people on WhatsApp.\" The opt-in must make clear that the person is agreeing to receive messages from your business, name the business, and comply with local law. You can collect it on your website, by SMS, in person or elsewhere ([Meta for Developers](https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in)).",
    },
    { type: "h3", text: "2. The 24-hour customer service window" },
    {
      type: "p",
      text: "When a customer messages you, a 24-hour customer service window opens, and it resets each time they message again. Inside that window your bot can send free-form replies. Outside it, you can only start a conversation with a pre-approved template message (marketing, utility or authentication) ([WhatsApp pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)).",
    },
    { type: "h3", text: "3. Automation must offer a route to a human" },
    {
      type: "p",
      text: "WhatsApp's Business Messaging Policy allows automation when responding within the 24-hour window, but says you \"must also have available prompt, clear, and direct escalation paths\" — such as transfer to a human agent, a phone number or email ([WhatsApp Business Messaging Policy](https://whatsappbusiness.com/policy/)). A bot that traps customers in a loop isn't just poor service; it breaks the policy.",
    },
    { type: "image", image: BLOG_IMAGES.waInline, caption: "Customers expect quick answers in chat — and a person when the question is complex." },

    { type: "h2", text: "How WhatsApp Platform pricing works now" },
    {
      type: "p",
      text: "Meta's pricing documentation describes these key points as of December 2026:",
    },
    {
      type: "ul",
      items: [
        "**Per-message pricing** has applied since 1 July 2025. Meta charges for delivered business-to-customer messages; it does not charge for messages customers send you.",
        "**Rates depend on the message category and the customer's country.** Meta publishes rate cards; partners may add their own fees.",
        "**Service replies** (free-form replies inside the 24-hour window) became chargeable again from 1 October 2026, after a monthly free tier of 1,000 service messages per business phone number.",
        "**Free entry point:** when a customer contacts you through a Click-to-WhatsApp ad and you reply within the service window, a free entry point window opens that the documentation says may remain open for up to 7 days.",
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Pricing changes often",
      text: "Meta has changed WhatsApp pricing several times. Always check the current [pricing page](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) and your provider's rate card before budgeting, and be cautious with older blog posts that describe conversation-based pricing.",
    },

    { type: "h2", text: "What a good business chatbot actually does" },
    {
      type: "p",
      text: "The most useful WhatsApp bots are narrow and dependable rather than clever. Typical starting points:",
    },
    {
      type: "ul",
      items: [
        "Answering repeat questions: opening hours, delivery areas, prices, order status.",
        "Collecting details before handover: name, order number, issue type.",
        "Booking or rescheduling appointments from available slots.",
        "Sending order confirmations and delivery updates (with opt-in, using utility templates).",
        "Routing to the right person or department when the bot isn't confident.",
      ],
    },
    {
      type: "p",
      text: "AI language models can make replies more natural and handle varied phrasing, but they should be grounded in your own approved information — your FAQs, policies and product data — and should hand over rather than guess when unsure.",
    },

    { type: "h2", text: "A step-by-step way to start" },
    {
      type: "ol",
      items: [
        "Export a month of chats and group them by question type. The top five types are your first scope.",
        "Write the approved answer for each, including when to escalate.",
        "Decide app or Platform based on volume, team size and integrations.",
        "Add opt-in wording to your website, checkout and forms.",
        "Launch with a visible \"talk to a person\" option and review transcripts weekly.",
        "Expand only once the first scope is answered reliably.",
      ],
    },

    { type: "cta" },

    {
      type: "p",
      text: "Wondering how a chatbot fits into a wider AI plan? Read [ready-made AI tools vs a custom AI solution](/blogs/ready-made-ai-tools-vs-custom-ai). If you want a bot connected to your store or CRM, see our [AI automation services](/services/ai-automation).",
    },
  ],
  sources: [
    { title: "Pricing on the WhatsApp Business Platform", publisher: "Meta for Developers", url: "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing", accessed: CHECKED },
    { title: "Getting opt-in for WhatsApp", publisher: "Meta for Developers", url: "https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in", accessed: CHECKED },
    { title: "WhatsApp Business Messaging Policy", publisher: "WhatsApp", url: "https://whatsappbusiness.com/policy/", accessed: CHECKED },
    { title: "WhatsApp Business app", publisher: "WhatsApp", url: "https://whatsappbusiness.com/products/business-app/", accessed: CHECKED },
    { title: "WhatsApp Business Platform", publisher: "WhatsApp", url: "https://whatsappbusiness.com/products/business-platform/", accessed: CHECKED },
  ],
  related: ["ready-made-ai-tools-vs-custom-ai", "shopify-in-pakistan-payments-cod", "start-online-business-pakistan"],
};
