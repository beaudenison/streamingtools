import Beams from "@/components/Beams";
import ChatSample from "@/components/ChatSample";
import BoardSample from "@/components/featured/BoardSample";
import Floaters from "@/components/Floaters";
import Letters from "@/components/Letters";
import { ClipFrame } from "@/components/VerticalCut";
import ToolLink from "@/components/ToolLink";
import { chatGG, portraitClip, streamerNotis } from "@/lib/tools";

// Dust in the lights.
const motes = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37 + 5) % 100,
  y: (i * 53 + 9) % 92,
  depth: 0.3 + ((i * 7) % 10) / 6,
  size: 0.5 + ((i * 3) % 7) / 5,
}));

/** The home page opener: the three tools on stage. Scrolling clears the stage. */
export default function Stage() {
  return (
    <section className="stage" data-stack="" data-scene="" data-t="">
      <Beams />
      <Floaters kind="is-mote" items={motes} />
      <div className="wrap stage-copy">
        <h1>
          <Letters text="Free tools for your stream" />
        </h1>
        <p>Make clips, keep up with chat, and tell your Discord who’s live.</p>
      </div>
      <div className="stage-set">
        <div className="prop prop-chat">
          <ChatSample />
        </div>
        <div className="prop prop-clip">
          <ClipFrame />
        </div>
        <div className="prop prop-notis">
          <BoardSample />
        </div>
      </div>
      <nav className="wrap plinths" aria-label="Pick a tool">
        {[chatGG, portraitClip, streamerNotis].map((tool) => (
          <ToolLink key={tool.name} href={tool.href} className="plinth">
            <img src={tool.icon} alt="" width={44} height={44} />
            <span>
              <b>{tool.name}</b>
              {tool.blurb}
            </span>
          </ToolLink>
        ))}
      </nav>
      <span className="shade" aria-hidden="true" />
    </section>
  );
}
