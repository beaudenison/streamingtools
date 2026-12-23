import Link from "next/link";
import { ChatBackdrop, ChatPops, ClipBackdrop, NotisBackdrop } from "@/components/Bands";
import ChatSample from "@/components/ChatSample";
import BoardSample from "@/components/featured/BoardSample";
import Letters from "@/components/Letters";
import Stage from "@/components/Stage";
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
    <main id="content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(listJsonLd) }}
      />
      <Stage />

      <section className="band band-clip" data-stack="" data-scene="" data-p="">
        <ClipBackdrop />
        <div className="cut-scene" data-t="pin">
          <div className="wrap band-tall">
          <div className="band-copy band-split">
            <h2 data-p="">
              <Letters text={portraitClip.name} />
            </h2>
            <div>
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
          </div>
          <VerticalCut />
          </div>
        </div>
        <span className="shade" aria-hidden="true" />
      </section>

      <section className="band band-chat" data-stack="" data-scene="" data-p="">
        <ChatBackdrop />
        <div className="wrap band-side">
          <div className="band-copy">
            <h2 data-p="">
              <Letters text={chatGG.name} />
            </h2>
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
          <div className="turn" data-p="">
            <ChatSample />
          </div>
        </div>
        <ChatPops />
        <span className="shade" aria-hidden="true" />
      </section>

      <section className="band band-notis" data-scene="" data-p="">
        <NotisBackdrop />
        <div className="wrap band-side">
          <div className="band-copy">
            <h2 data-p="">
              <Letters text={streamerNotis.name} />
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
          <div className="turn" data-p="">
            <BoardSample />
          </div>
        </div>
      </section>
    </main>
  );
}
