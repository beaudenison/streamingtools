import type { Metadata } from "next";
import { site } from "@/lib/site";

export type Faq = { q: string; a: string };

/** The site-wide share picture, for pages without their own. Next.js serves it from app/opengraph-image.jpg. */
const siteImage = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Free tools for Twitch and Kick streamers",
};

export function pageMeta({
  title,
  description,
  path,
  ownImage = true,
}: {
  title: string;
  description: string;
  path: string;
  /** False when the page has no opengraph-image file next to it. */
  ownImage?: boolean;
}): Metadata {
  const images = ownImage ? {} : { images: [siteImage] };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: path,
      siteName: site.name,
      title,
      description,
      ...images,
    },
    twitter: {
      card: "summary_large_image",
      site: site.twitter,
      creator: site.twitter,
      title,
      description,
      ...images,
    },
  };
}

export function breadcrumb(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? site.url : `${site.url}${item.path}`,
    })),
  };
}

export function faqPage(faqs: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

export function jsonLd(graph: object) {
  return JSON.stringify(graph).replace(/</g, "\\u003c");
}
