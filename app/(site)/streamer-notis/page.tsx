import Faq from "@/components/Faq";
import Steps from "@/components/Steps";
import BoardSample from "@/components/featured/BoardSample";
import FeaturedDashboard from "@/components/featured/FeaturedDashboard";
import { discordViewer } from "@/lib/featured/discord";
import { pageMeta } from "@/lib/seo";
import { streamerNotis } from "@/lib/tools";

export const dynamic = "force-dynamic";

export const metadata = {
  ...pageMeta({
    title: streamerNotis.seoTitle,
    description: streamerNotis.description,
    path: "/streamer-notis",
    keywords: streamerNotis.keywords,
  }),
  // To open it to everyone: set FEATURED_ALLOWED_DISCORD_IDS to *, remove this line and the
  // Beta tags, and add the page to the sitemap.
  robots: { index: false, follow: false },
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
      <main className="wrap main" id="content">
        <div className="page-title">
          <img src={streamerNotis.icon} alt="" width={40} height={40} />
          <h1>{streamerNotis.name}</h1>
        </div>
        <FeaturedDashboard />
        <Faq items={streamerNotis.faqs} />
      </main>
    );
  }

  return (
    <main className="wrap main" id="content">
      <section className="panel panel-notis panel-hero">
        <div className="panel-copy">
          <img src="/icons/streamer-notis-dark.svg" alt="" width={56} height={56} />
          <h1>
            {streamerNotis.name} <span className="tag">Beta</span>
          </h1>
          <p>
            Show your Discord which of your streamers are live on Twitch and Kick, in one message that
            keeps itself up to date.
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
            Free. Signing in shares your Discord name and your list of servers, never your messages. It’s
            invite-only during the beta.
          </p>
        </div>
        <BoardSample />
      </section>
      <Steps title="Set up in three steps" items={streamerNotis.steps} />
      <Faq items={streamerNotis.faqs} />
    </main>
  );
}
