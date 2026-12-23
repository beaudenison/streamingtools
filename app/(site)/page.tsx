import Link from "next/link";
import ChatSample from "@/components/ChatSample";
import BoardSample from "@/components/featured/BoardSample";
import VerticalCut from "@/components/VerticalCut";
import { jsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { chatGG, chatggUrl, isExternal, portraitClip, storeUrl, streamerNotis, tools } from "@/lib/tools";

export const metadata = {
  alternates: { canonical: "/" },
};

const listJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Streaming tools",
  itemListElement: tools.map((tool, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: tool.name,
    url: isExternal(tool.href) ? tool.href : `${site.url}${tool.href}`,
    description: tool.description,
  })),
};

export default function HomePage() {
  return (
    <main className="wrap main" id="content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(listJsonLd) }}
      />
      <div className="intro">
        <h1>Free tools for your stream</h1>
        <p>Make clips, keep up with chat, and tell your Discord who’s live.</p>
      </div>

      <div className="panels">
        <section className="panel panel-clip">
          <div className="panel-copy">
            <img src={portraitClip.icon} alt="" width={48} height={48} />
            <h2>{portraitClip.name}</h2>
            <p>
              Turn a stream recording into a vertical clip for TikTok, Shorts, and Reels. Your camera
              goes on top, the gameplay goes below.
            </p>
            <div className="actions">
              <a className="btn" href={storeUrl} target="_blank" rel="noopener noreferrer">
                Get it on Microsoft Store
              </a>
              <Link className="btn btn-quiet" href={portraitClip.href}>
                See how it works
              </Link>
            </div>
            <p className="fine">Free for Windows. No account, no watermark.</p>
          </div>
          <VerticalCut />
        </section>

        <section className="panel panel-chat">
          <div className="panel-copy">
            <img src={chatGG.icon} alt="" width={48} height={48} />
            <h2>{chatGG.name}</h2>
            <p>
              Read, reply to, and moderate Twitch and Kick chat in one feed. One OBS overlay puts chat,
              follows, and subs on stream.
            </p>
            <div className="actions">
              <a className="btn" href={chatggUrl} target="_blank" rel="noopener noreferrer">
                Open ChatGG
              </a>
            </div>
          </div>
          <ChatSample />
        </section>

        <section className="panel panel-notis">
          <div className="panel-copy">
            <img src="/icons/streamer-notis-dark.svg" alt="" width={48} height={48} />
            <h2>
              {streamerNotis.name} <span className="tag">Beta</span>
            </h2>
            <p>
              A Discord board that shows which of your streamers are live on Twitch and Kick, and keeps
              itself up to date.
            </p>
            <div className="actions">
              <Link className="btn" href={streamerNotis.href}>
                Set up a board
              </Link>
            </div>
          </div>
          <BoardSample />
        </section>
      </div>

      <p className="moved">
        Looking for Chat Overlay or Alerts? <a href={chatggUrl}>ChatGG</a> does both now. Links already
        in your OBS still work, and you can <Link href="/account">manage your old sign-in</Link>.
      </p>
    </main>
  );
}
