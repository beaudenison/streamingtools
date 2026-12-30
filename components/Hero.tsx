import ChatSample from "@/components/ChatSample";
import ToolLink from "@/components/ToolLink";
import { ClipFrame } from "@/components/VerticalCut";
import { menu, streamSetup } from "@/lib/tools";

/** The home page opener: one stream, with what each tool does for it around the screen. */
export default function Hero() {
  return (
    <section className="hero" data-scroll="past">
      <div className="wrap hero-copy">
        <h1>Free tools for Twitch and Kick streamers</h1>
        <div>
          <p>
            Turn recordings into vertical clips, run both chats from one window, and let your Discord know
            who’s live.
          </p>
          <nav className="picks" aria-label="Pick a tool">
            {menu.map((tool) => (
              <ToolLink key={tool.name} href={tool.href} className="pick">
                <img src={tool.icon} alt="" width={28} height={28} />
                {tool.name}
                {tool === streamSetup ? <small>Paid</small> : null}
              </ToolLink>
            ))}
          </nav>
        </div>
      </div>
      <div className="setup">
        <div className="screen" role="img" aria-label="A stream with gameplay and the streamer’s camera in the corner">
          <img className="glow" src="/portrait-clip/game.webp" alt="" width={1280} height={720} />
          <div className="screen-picture">
            <img src="/portrait-clip/game.webp" alt="" width={1280} height={720} fetchPriority="high" />
            <img className="screen-cam" src="/portrait-clip/face.webp" alt="" width={800} height={450} />
          </div>
        </div>
        <div className="setup-chat">
          <ChatSample />
        </div>
        <div className="setup-clip">
          <ClipFrame />
        </div>
        <div className="setup-live" role="img" aria-label="Discord showing that Nova is live">
          <img src="/icons/streamer-notis.svg" alt="" width={40} height={40} />
          <p>
            <b>Nova is live</b>
            Ranked until we hit Diamond
          </p>
        </div>
      </div>
    </section>
  );
}
