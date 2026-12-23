const marks = {
  twitch: {
    name: "Twitch",
    path: "M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z",
  },
  kick: {
    name: "Kick",
    path: "M1.333 0h8v5.333H12V2.667h2.667V0h8v8H20v2.667h-2.667v2.666H20V16h2.667v8h-8v-2.667H12v-2.666H9.333V24h-8Z",
  },
};

export default function PlatformMark({ platform }: { platform: "twitch" | "kick" }) {
  const mark = marks[platform];
  return (
    <svg className={`mark mark-${platform}`} viewBox="0 0 24 24" role="img" aria-label={mark.name}>
      <path d={mark.path} />
    </svg>
  );
}
