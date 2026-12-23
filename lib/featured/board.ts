// Shared by the site and the bot in /bot. Keep this file free of imports.

export type Platform = "twitch" | "kick";

export type Streamer = {
  id: string;
  name: string;
  twitch: string;
  kick: string;
  pinned: boolean;
};

export type BoardSettings = {
  channelId: string;
  pingRoleId: string;
  title: string;
  accent: string;
  showOffline: boolean;
  streamers: Streamer[];
};

export type LiveInfo = {
  platform: Platform;
  title: string;
  game: string;
  thumbnail: string;
  /** Unix ms, or 0 when the platform did not say. */
  startedAt: number;
};

export type LiveMap = Record<string, LiveInfo>;

export type LiveStreamer = {
  streamer: Streamer;
  live: LiveInfo[];
  title: string;
  game: string;
  thumbnail: string;
  startedAt: number;
};

export type BoardPlan = {
  featured: LiveStreamer[];
  more: LiveStreamer[];
  offline: Streamer[];
};

export type BoardReport = {
  error: string;
  live: Array<{
    id: string;
    platforms: Platform[];
    title: string;
    game: string;
    thumbnail: string;
    startedAt: number;
  }>;
};

export const maxStreamers = 50;
/** Discord allows 40 components in one message. Five large cards use 36. */
export const maxFeatured = 5;

export const defaultBoard: BoardSettings = {
  channelId: "",
  pingRoleId: "",
  title: "Featured Streamers",
  accent: "#11ad32",
  showOffline: true,
  streamers: [],
};

const snowflake = /^\d{15,22}$/;

export function isSnowflake(value: unknown): value is string {
  return typeof value === "string" && snowflake.test(value);
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

/** Accepts a login or a pasted channel link. Returns "" when it is not a valid name. */
export function cleanLogin(platform: Platform, value: unknown) {
  const raw = text(value, 200)
    .toLowerCase()
    .replace(/^(https?:\/\/)?((www|m)\.)?(twitch\.tv|kick\.com)\//, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "");
  const valid = platform === "twitch" ? /^[a-z0-9_]{1,25}$/ : /^[a-z0-9_-]{1,30}$/;
  return valid.test(raw) ? raw : "";
}

export function sanitizeBoard(value: unknown): BoardSettings {
  const input = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const list = Array.isArray(input.streamers) ? input.streamers : [];
  const streamers: Streamer[] = [];
  const ids = new Set<string>();
  for (const item of list.slice(0, maxStreamers)) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const twitch = cleanLogin("twitch", row.twitch);
    const kick = cleanLogin("kick", row.kick);
    const id = text(row.id, 40);
    if ((!twitch && !kick) || !/^[a-zA-Z0-9-]{1,40}$/.test(id) || ids.has(id)) continue;
    ids.add(id);
    streamers.push({
      id,
      name: text(row.name, 40) || twitch || kick,
      twitch,
      kick,
      pinned: row.pinned === true,
    });
  }
  const accent = text(input.accent, 7);
  return {
    channelId: isSnowflake(input.channelId) ? input.channelId : "",
    pingRoleId: isSnowflake(input.pingRoleId) ? input.pingRoleId : "",
    title: text(input.title, 60) || defaultBoard.title,
    accent: /^#[0-9a-fA-F]{6}$/.test(accent) ? accent.toLowerCase() : defaultBoard.accent,
    showOffline: input.showOffline !== false,
    streamers,
  };
}

export function liveKey(platform: Platform, login: string) {
  return `${platform}:${login}`;
}

export function channelUrl(platform: Platform, login: string) {
  return platform === "twitch" ? `https://www.twitch.tv/${login}` : `https://kick.com/${login}`;
}

export function planBoard(streamers: Streamer[], live: LiveMap): BoardPlan {
  const online: LiveStreamer[] = [];
  const offline: Streamer[] = [];
  for (const streamer of streamers) {
    const on: LiveInfo[] = [];
    if (streamer.twitch && live[liveKey("twitch", streamer.twitch)]) {
      on.push(live[liveKey("twitch", streamer.twitch)]);
    }
    if (streamer.kick && live[liveKey("kick", streamer.kick)]) {
      on.push(live[liveKey("kick", streamer.kick)]);
    }
    if (!on.length) {
      offline.push(streamer);
      continue;
    }
    const starts = on.map((item) => item.startedAt).filter((at) => at > 0);
    online.push({
      streamer,
      live: on,
      title: on.find((item) => item.title)?.title ?? "",
      game: on.find((item) => item.game)?.game ?? "",
      thumbnail: on.find((item) => item.thumbnail)?.thumbnail ?? "",
      startedAt: starts.length ? Math.min(...starts) : 0,
    });
  }
  // Pinned first in list order, then whoever went live most recently.
  const order = new Map(streamers.map((item, index) => [item.id, index]));
  const place = (item: LiveStreamer) => order.get(item.streamer.id) ?? 0;
  online.sort((a, b) => {
    if (a.streamer.pinned !== b.streamer.pinned) return a.streamer.pinned ? -1 : 1;
    if (a.streamer.pinned) return place(a) - place(b);
    return b.startedAt - a.startedAt || place(a) - place(b);
  });
  return {
    featured: online.slice(0, maxFeatured),
    more: online.slice(maxFeatured),
    offline,
  };
}
