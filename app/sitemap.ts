import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Change a date only when the page's content really changes. Search engines stop trusting it otherwise.
const pages: { path: string; updated: string; images?: string[] }[] = [
  { path: "", updated: "2026-12-23", images: ["/opengraph-image.jpg"] },
  {
    path: "/portrait-clip",
    updated: "2026-12-23",
    images: ["/portrait-clip/editor.webp", "/portrait-clip/zoom.webp", "/portrait-clip/timeline.webp"],
  },
  { path: "/streamer-notis", updated: "2026-12-23" },
  { path: "/privacy", updated: "2026-12-23" },
  { path: "/terms", updated: "2026-12-22" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, updated, images }) => ({
    url: `${site.url}${path}`,
    lastModified: updated,
    images: images?.map((image) => `${site.url}${image}`),
  }));
}
