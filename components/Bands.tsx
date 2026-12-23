import type { ReactNode } from "react";
import Floaters from "@/components/Floaters";

const rows = [
  "clip it!!  that was so clean  no way  GG  one more round  what game is next?  ",
  "hi from Twitch  hi from Kick  welcome in  first time catching this live  ",
  "W  I can’t believe that worked  let’s go  is this a new setup?  looks great  ",
  "GG  run it back  hi from Kick  that was so clean  ok one more  clip it!!  ",
];

/** Rows of chat behind the ChatGG section. They slide past each other as you scroll. */
export function ChatBackdrop() {
  return (
    <div className="drift" data-v="" aria-hidden="true">
      {rows.map((row, index) => (
        <span key={index}>{row.repeat(3)}</span>
      ))}
    </div>
  );
}

function Pop({ children }: { children: ReactNode }) {
  return <span className="pop">{children}</span>;
}

/** Single messages floating in front of the chat. */
export function ChatPops() {
  return (
    <Floaters
      kind="is-pop"
      items={[
        { x: 88, y: 12, depth: 0.55, turn: 5, body: <Pop>GG</Pop> },
        { x: 41, y: 84, depth: 0.8, turn: -5, body: <Pop>clip it!!</Pop> },
        { x: 84, y: 86, depth: 1.1, turn: 7, body: <Pop>W</Pop> },
        { x: 44, y: 9, depth: 0.35, turn: -8, body: <Pop>let’s go</Pop> },
      ]}
    />
  );
}

/** Empty vertical clips behind Portrait Clip. */
export function ClipBackdrop() {
  return (
    <Floaters
      kind="is-frame"
      items={[
        { x: 4, y: 22, depth: 0.5, size: 1, turn: -14 },
        { x: 34, y: 6, depth: 0.25, size: 0.6, turn: 9 },
        { x: 92, y: 14, depth: 0.7, size: 1.3, turn: 12 },
        { x: 78, y: 62, depth: 0.4, size: 0.8, turn: -8 },
        { x: 14, y: 76, depth: 0.9, size: 1.5, turn: 16 },
        { x: 52, y: 88, depth: 0.6, size: 0.7, turn: -18 },
      ]}
    />
  );
}

/** The play button and live dots from the Streamer Notis icon. */
export function NotisBackdrop() {
  return (
    <Floaters
      kind="is-live"
      items={[
        { x: 1, y: 14, depth: 0.7, size: 0.5 },
        { x: 38, y: 8, depth: 0.35, size: 0.25 },
        { x: 47, y: 84, depth: 1, size: 0.7 },
        { x: 14, y: 88, depth: 0.5, size: 0.3 },
        { x: 95, y: 78, depth: 0.8, size: 0.4 },
      ]}
    />
  );
}
