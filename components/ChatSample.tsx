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

export default function ChatSample() {
  return (
    <ul className="chat-sample" aria-label="Example of a merged chat">
      {lines.map((line, index) => (
        <li key={index} className={"event" in line ? "is-event" : ""}>
          <PlatformMark platform={line.on} />
          {"event" in line ? (
            <span>{line.event}</span>
          ) : (
            <span>
              <b style={{ color: line.color }}>{line.name}</b> {line.text}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
