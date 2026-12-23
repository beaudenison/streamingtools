import { NotisBackdrop } from "@/components/Bands";
import Faq from "@/components/Faq";
import Letters from "@/components/Letters";
import Steps from "@/components/Steps";
import BoardSample from "@/components/featured/BoardSample";
import FeaturedDashboard from "@/components/featured/FeaturedDashboard";
import { discordViewer } from "@/lib/featured/discord";
import { pageMeta } from "@/lib/seo";
import { streamerNotis } from "@/lib/tools";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: streamerNotis.seoTitle,
  description: streamerNotis.description,
  path: "/streamer-notis",
  keywords: streamerNotis.keywords,
});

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
            <img src={streamerNotis.icon} alt="" width={52} height={52} />
            <h1>{streamerNotis.name}</h1>
          </div>
          <FeaturedDashboard />
        </div>
        <Faq items={streamerNotis.faqs} />
      </main>
    );
  }

  return (
    <main id="content">
      <section className="band band-notis band-first" data-scene="" data-p="">
        <NotisBackdrop />
        <div className="wrap band-side">
          <div className="band-copy">
            <h1 data-p="">
              <Letters text={streamerNotis.name} />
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
              Free. Signing in shares your Discord name and your list of servers, never your messages.
            </p>
          </div>
          <div className="turn" data-p="">
            <BoardSample />
          </div>
        </div>
      </section>
      <Steps title="Set up in three steps" items={streamerNotis.steps} />
      <Faq items={streamerNotis.faqs} />
    </main>
  );
}
