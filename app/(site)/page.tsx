import Link from "next/link";
import ChatSample from "@/components/ChatSample";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import Points from "@/components/Points";
import ToolLabel from "@/components/ToolLabel";
import VerticalCut from "@/components/VerticalCut";
import BoardSample from "@/components/featured/BoardSample";
import { faqPage, jsonLd, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import {
  chatGG,
  chatggUrl,
  homeFaqs,
  isExternal,
  portraitClip,
  storeUrl,
  streamerNotis,
  streamSetup,
  tools,
} from "@/lib/tools";

export const metadata = pageMeta({ title: site.title, description: site.description, path: "/", ownImage: false });

const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ItemList",
      name: "Free streaming tools",
      itemListElement: tools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.name,
        url: isExternal(tool.href) ? tool.href : `${site.url}${tool.href}`,
        description: tool.description,
      })),
    },
    faqPage(homeFaqs),
  ],
};

export default function HomePage() {
  return (
    <main id="content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(homeJsonLd) }} />
      <Hero />

      <section className="cut-scene" data-scroll="pinned">
        <div className="wrap cut-hold">
          <div className="split">
            <div>
              <ToolLabel tool={portraitClip} />
              <h2>Get clips out of your recordings</h2>
            </div>
            <div className="copy">
              <p>
                Your camera goes on top, the gameplay goes underneath, and it’s ready for TikTok, Shorts, and
                Reels. Free for Windows, with no account and no watermark.
              </p>
              <div className="actions">
                <a className="btn" href={storeUrl} target="_blank" rel="noopener noreferrer">
                  Get it on Microsoft Store
                </a>
                <Link className="btn btn-quiet" href={portraitClip.href}>
                  See how it works
                </Link>
              </div>
            </div>
          </div>
          <VerticalCut />
        </div>
      </section>

      <section className="wrap block side">
        <div className="copy">
          <ToolLabel tool={chatGG} />
          <h2>One window for Twitch and Kick chat</h2>
          <p>
            Read, reply, and moderate on both at once with ChatGG, from your PC or your phone. Add one browser
            source in OBS and it all shows up on stream too.
          </p>
          <Points items={["Both chats in one feed", "Reply and moderate from the same place", "Follows, subs, and raids on your overlay"]} />
          <div className="actions">
            <a className="btn" href={chatggUrl} target="_blank" rel="noopener noreferrer">
              Open ChatGG
            </a>
          </div>
        </div>
        <div className="lit lit-chat">
          <ChatSample />
        </div>
      </section>

      <section className="wrap block side side-flip">
        <div className="copy">
          <ToolLabel tool={streamerNotis} />
          <h2>Your Discord always knows who’s live</h2>
          <p>
            Streamer Notis keeps one message in your server with everyone who’s streaming right now. It updates
            itself, so nobody has to drop links.
          </p>
          <Points
            items={[
              "Watches Twitch and Kick",
              "Pin your main streamers to the top",
              "Can ping a role when someone goes live",
            ]}
          />
          <div className="actions">
            <Link className="btn" href={streamerNotis.href}>
              Set up Streamer Notis
            </Link>
          </div>
        </div>
        <div className="lit lit-notis">
          <BoardSample />
        </div>
      </section>

      <section className="wrap block side">
        <div className="copy">
          <ToolLabel tool={streamSetup} />
          <h2>Your whole setup in the cloud</h2>
          <p>
            You just want to go outside and stream, so let us worry about the tech. StreamSetup is a paid service
            where we build your IRL streaming setup for you, keep it running, and make sure losing signal doesn’t
            end your stream.
          </p>
          <Points
            items={[
              "Chat sees your BRB screen until your signal is back",
              "Come home and keep streaming from your PC",
              "Go live on Twitch, Kick, and YouTube at once",
            ]}
          />
          <div className="actions">
            <a className="btn" href={streamSetup.href} target="_blank" rel="noopener">
              See the IRL streaming setup
            </a>
          </div>
        </div>
        <div className="lit lit-setup">
          <img
            src="/streamsetup/studio-960.webp"
            srcSet="/streamsetup/studio-960.webp 960w, /streamsetup/studio-1600.webp 1600w"
            sizes="(max-width: 980px) min(620px, 100vw), 50vw"
            alt="The StreamSetup page, with scenes, a live picture, audio levels, and Twitch and Kick both live"
            width={1600}
            height={956}
            loading="lazy"
          />
        </div>
      </section>

      <Faq items={homeFaqs} />
    </main>
  );
}
