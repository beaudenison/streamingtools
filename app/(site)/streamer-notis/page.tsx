import Faq from "@/components/Faq";
import MoreTools from "@/components/MoreTools";
import Steps from "@/components/Steps";
import ToolLabel from "@/components/ToolLabel";
import BoardSample from "@/components/featured/BoardSample";
import FeaturedDashboard from "@/components/featured/FeaturedDashboard";
import { discordViewer } from "@/lib/featured/discord";
import { breadcrumb, faqPage, jsonLd, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { streamerNotis } from "@/lib/tools";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: streamerNotis.seoTitle,
  description: streamerNotis.description,
  path: "/streamer-notis",
});

const botJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: streamerNotis.name,
      description: streamerNotis.description,
      applicationCategory: "CommunicationApplication",
      applicationSubCategory: "Discord bot",
      operatingSystem: "Discord",
      url: `${site.url}/streamer-notis`,
      image: `${site.url}/icons/streamer-notis.svg`,
      isAccessibleForFree: true,
      featureList: streamerNotis.features.map((item) => item.title),
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@id": `${site.url}/#beau` },
    },
    breadcrumb([
      { name: "Streaming Tools", path: "/" },
      { name: streamerNotis.name, path: "/streamer-notis" },
    ]),
    faqPage(streamerNotis.faqs),
  ],
};

const errors: Record<string, string> = {
  setup: "Discord sign-in isn’t set up on this server yet.",
  denied: "The sign-in was cancelled.",
  failed: "Sign-in didn’t finish. Try again.",
};

export default async function StreamerNotisPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const error = query.error ? errors[query.error] || "" : "";
  const viewer = await discordViewer().catch(() => null);

  if (viewer) {
    return (
      <main className="main" id="content">
        <div className="wrap">
          <div className="page-title">
            <img src={streamerNotis.icon} alt="" width={40} height={40} />
            <h1>{streamerNotis.name}</h1>
          </div>
          <FeaturedDashboard />
        </div>
      </main>
    );
  }

  return (
    <main id="content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(botJsonLd) }} />
      <section className="wrap opener side">
        <div className="copy">
          <ToolLabel tool={streamerNotis} />
          <h1>Show your Discord who’s live</h1>
          <p>
            Pick your streamers and a channel. The bot keeps one message there with everyone who’s live on
            Twitch and Kick, and updates it for you.
          </p>
          {error ? (
            <p className="notice" role="alert">
              {error}
            </p>
          ) : null}
          <div className="actions">
            <a className="btn" href="/api/featured/auth">
              Sign in with Discord
            </a>
          </div>
          <p className="fine">
            Free. Signing in shares your Discord name and your list of servers, never your messages.
          </p>
        </div>
        <div className="lit lit-notis">
          <BoardSample />
        </div>
      </section>

      <Steps title="Set up in three steps" items={streamerNotis.steps} />

      <section className="wrap block">
        <h2>What the bot does</h2>
        <div className="facts">
          {streamerNotis.features.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <Faq items={streamerNotis.faqs} />
      <MoreTools except={streamerNotis} />
    </main>
  );
}
