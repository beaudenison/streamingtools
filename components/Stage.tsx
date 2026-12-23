"use client";

import { useRef, type PointerEvent } from "react";
import Beams from "@/components/Beams";
import ChatSample from "@/components/ChatSample";
import BoardSample from "@/components/featured/BoardSample";
import { ClipFrame } from "@/components/VerticalCut";
import ToolLink from "@/components/ToolLink";
import { chatGG, portraitClip, streamerNotis } from "@/lib/tools";

/** The home page opener: the three tools on stage. They lean toward the pointer. */
export default function Stage() {
  const set = useRef<HTMLDivElement>(null);

  function lean(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    set.current?.style.setProperty("--lean", String((event.clientX - box.left) / box.width - 0.5));
  }

  return (
    <section
      className="stage"
      onPointerMove={lean}
      onPointerLeave={() => set.current?.style.setProperty("--lean", "0")}
    >
      <Beams />
      <div className="wrap stage-copy">
        <h1>Free tools for your stream</h1>
        <p>Make clips, keep up with chat, and tell your Discord who’s live.</p>
      </div>
      <div className="stage-set" ref={set}>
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
    </section>
  );
}
