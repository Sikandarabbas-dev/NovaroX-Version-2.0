import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /admin is also noindex (metadata + X-Robots-Tag); hiding it is not its security.
      disallow: ["/api/", "/admin"],
    },
    sitemap: `${siteConfig.website}/sitemap.xml`,
  };
}
