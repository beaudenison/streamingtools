import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The overlays send a noindex header instead. Blocking them here would hide it from search engines.
      disallow: "/api/",
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
