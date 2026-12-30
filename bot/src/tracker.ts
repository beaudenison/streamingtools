import {
  liveKey,
  planBoard,
  type BoardSettings,
  type LiveInfo,
  type LiveMap,
  type Platform,
} from "../../lib/featured/board.ts";

/** Checks in a row that must say "offline" before a streamer goes grey. */
export const missesToOffline = 3;
/** No ping or new message for a stream that was already running when the bot noticed it. */
export const freshMs = 15 * 60_000;

export type Tracked = Record<string, { info: LiveInfo; misses: number }>;

/** Applies one successful check. A failed check is never applied, so an outage changes nothing. */
export function track(current: Tracked, platform: Platform, logins: string[], live: LiveMap): Tracked {
  const next: Tracked = {};
  for (const [key, value] of Object.entries(current)) {
    if (value.info.platform !== platform) next[key] = value;
  }
  for (const login of logins) {
    const key = liveKey(platform, login);
    const info = live[key];
    if (info) next[key] = { info, misses: 0 };
    else if (current[key] && current[key].misses + 1 < missesToOffline) {
      next[key] = { ...current[key], misses: current[key].misses + 1 };
    }
  }
  return next;
}

export function liveMap(tracked: Tracked): LiveMap {
  return Object.fromEntries(Object.entries(tracked).map(([key, value]) => [key, value.info]));
}

/** Streamer id → the ping message sent for this stream, or "" when none was sent. */
export type Online = Record<string, string>;

export function pingChanges(settings: BoardSettings, live: LiveMap, online: Online, now: number) {
  const plan = planBoard(settings.streamers, live);
  const on = [...plan.featured, ...plan.more];
  const ids = new Set(on.map((item) => item.streamer.id));
  const started = on.filter((item) => !(item.streamer.id in online));
  const fresh = started.filter((item) => item.startedAt > 0 && now - item.startedAt < freshMs);
  return {
    started,
    fresh,
    ping: settings.pingRoleId ? fresh : [],
    ended: Object.keys(online).filter((id) => !ids.has(id)),
  };
}
