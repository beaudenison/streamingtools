import Link from "next/link";
import Faq from "@/components/Faq";
import FeaturedDashboard from "@/components/featured/FeaturedDashboard";
import { featured } from "@/lib/featured/tool";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  ...pageMeta({
    title: featured.seoTitle,
    description: featured.description,
    path: "/streamer-notis",
    keywords: featured.keywords,
  }),
  // Remove this line, and add the tool to `tools` and the sitemap, to open it to everyone.
  robots: { index: false, follow: false },
};

const errors: Record<string, string> = {
  setup: "Discord sign-in is not set up on this server yet.",
  denied: "The sign-in was cancelled.",
  failed: "Sign-in did not finish. Try again.",
};

export default async function FeaturedPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  return (
    <main className="main">
      <Link href="/" className="back">
        ← Tools
      </Link>
      <div className="tool-hero">
        <div className="tool-hero-top">
          <img className="tool-icon" src={featured.icon} alt="" width={64} height={64} />
          <div>
            <h1>{featured.name}</h1>
            <p className="lede">{featured.description}</p>
          </div>
        </div>
      </div>
      <FeaturedDashboard error={query.error ? errors[query.error] || "" : ""} />
      <div className="steps">
        {(featured.steps ?? []).map((step, i) => (
          <div key={step} className="step">
            <span className="step-n">0{i + 1}</span>
            <p>{step}</p>
          </div>
        ))}
      </div>
      <Faq items={featured.faqs} />
    </main>
  );
}
