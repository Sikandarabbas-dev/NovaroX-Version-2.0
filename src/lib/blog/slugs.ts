// Published article slugs. Kept dependency-free so src/proxy.ts can import it without pulling
// article content into the proxy bundle. src/lib/blog/index.ts asserts in development that this
// list matches the registered articles.
export const BLOG_SLUGS = [
  "start-online-business-pakistan",
  "seo-vs-google-ads-small-business",
  "wordpress-vs-custom-website",
  "shopify-in-pakistan-payments-cod",
  "whatsapp-chatbot-for-business",
  "logo-vs-brand-identity",
  "ready-made-ai-tools-vs-custom-ai",
] as const;
