"use client";

import { useEffect, useState } from "react";
import PlatformMark from "@/components/PlatformMark";

const lines = [
  { on: "kick", name: "lateNightLu", color: "#ffd45c", text: "hi from Kick" },
  { on: "twitch", name: "beanbag", color: "#7ee0ff", text: "hi from Twitch" },
  { on: "kick", name: "north_paw", color: "#ff9d9d", text: "what game is next?" },
  { on: "twitch", name: "PixelPanda", color: "#ff7ab8", text: "is this a new setup? looks great" },
  { on: "kick", name: "speedrunSam", color: "#35d6c4", text: "that was so clean" },
  { on: "twitch", event: "GiftQueen gifted 5 subs" },
  { on: "kick", name: "cozy_gamer", color: "#a5dc4a", text: "I can’t believe that worked" },
  { on: "twitch", name: "ChatGoblin", color: "#ff8a5c", text: "clip it!!" },
  { on: "kick", event: "mellow_mo followed" },
  { on: "twitch", name: "dark_navy_user", color: "#9db4ff", text: "first time catching this live" },
  { on: "kick", name: "speedrunSam", color: "#35d6c4", text: "welcome!" },
  { on: "twitch", name: "PixelPanda", color: "#ff7ab8", text: "ok one more round" },
] as const;

const shown = 11;
const everyMs = 1900;

/** Made-up Twitch and Kick chat that keeps moving, unless the visitor asked for less motion. */
export default function ChatSample() {
  const [last, setLast] = useState<number>(lines.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setLast((was) => was + 1);
    }, everyMs);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="chat-sample" role="img" aria-label="Example of Twitch and Kick chat in one feed">
      <ul>
        {Array.from({ length: shown }, (_, index) => last - shown + index).map((at) => {
          const line = lines[at % lines.length];
          const fresh = at >= lines.length ? " is-new" : "";
          return (
            <li key={at} className={("event" in line ? "is-event" : "") + fresh}>
              <PlatformMark platform={line.on} />
              {"event" in line ? (
                <span>{line.event}</span>
              ) : (
                <span>
                  <b style={{ color: line.color }}>{line.name}</b> {line.text}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
