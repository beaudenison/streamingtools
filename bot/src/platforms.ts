import { liveKey, type LiveInfo, type LiveMap, type Platform } from "../../lib/featured/board.ts";

const timeout = () => AbortSignal.timeout(15_000);

function chunks<T>(items: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function appToken(url: string, id: string, secret: string) {
  let current: { value: string; expires: number } | null = null;
  return {
    clear() {
      current = null;
    },
    async get() {
      if (current && current.expires > Date.now() + 60_000) return current.value;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: id,
          client_secret: secret,
          grant_type: "client_credentials",
        }),
        signal: timeout(),
      });
      if (!response.ok) throw new Error(`token ${response.status}`);
      const data = (await response.json()) as { access_token?: string; expires_in?: number | string };
      if (!data.access_token) throw new Error("token missing");
      current = {
        value: data.access_token,
        expires: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      };
      return current.value;
    },
  };
}

type Token = ReturnType<typeof appToken>;

async function getJson(url: URL, token: Token, headers: Record<string, string> = {}) {
  for (let attempt = 0; ; attempt += 1) {
    const response = await fetch(url, {
      headers: { ...headers, Authorization: `Bearer ${await token.get()}` },
      signal: timeout(),
    });
    if (response.ok) return response.json() as Promise<unknown>;
    // A revoked app token is replaced once.
    if (response.status === 401 && attempt === 0) {
      token.clear();
      continue;
    }
    throw new Error(`${url.hostname} ${response.status}`);
  }
}

function startTime(value: unknown) {
  const at = typeof value === "string" ? Date.parse(value) : NaN;
  // Kick sends year 1 for "no start time".
  return Number.isFinite(at) && at > Date.UTC(2010, 0) ? at : 0;
}

export function readTwitch(body: unknown): Array<[string, LiveInfo]> {
  const rows = (body as { data?: Array<Record<string, unknown>> }).data ?? [];
  return rows
    .filter((row) => row.type === "live" && typeof row.user_login === "string")
    .map((row) => [
      liveKey("twitch", String(row.user_login).toLowerCase()),
      {
        platform: "twitch",
        title: String(row.title ?? ""),
        game: String(row.game_name ?? ""),
        thumbnail: String(row.thumbnail_url ?? "")
          .replace("{width}", "1280")
          .replace("{height}", "720"),
        startedAt: startTime(row.started_at),
      },
    ]);
}

export function readKick(body: unknown): Array<[string, LiveInfo]> {
  type Row = {
    slug?: string;
    stream_title?: string;
    category?: { name?: string };
    stream?: { is_live?: boolean; start_time?: string; thumbnail?: string };
  };
  const rows = (body as { data?: Row[] }).data ?? [];
  return rows
    .filter((row) => row.stream?.is_live === true && row.slug)
    .map((row) => [
      liveKey("kick", String(row.slug).toLowerCase()),
      {
        platform: "kick",
        title: row.stream_title ?? "",
        game: row.category?.name ?? "",
        thumbnail: row.stream?.thumbnail ?? "",
        startedAt: startTime(row.stream?.start_time),
      },
    ]);
}

export function createPlatforms(env: NodeJS.ProcessEnv) {
  const twitch = appToken(
    "https://id.twitch.tv/oauth2/token",
    env.TWITCH_CLIENT_ID ?? "",
    env.TWITCH_CLIENT_SECRET ?? "",
  );
  const kick = appToken(
    "https://id.kick.com/oauth/token",
    env.KICK_CLIENT_ID ?? "",
    env.KICK_CLIENT_SECRET ?? "",
  );

  return async function fetchLive(platform: Platform, logins: string[]): Promise<LiveMap> {
    const found: Array<[string, LiveInfo]> = [];
    if (platform === "twitch") {
      for (const part of chunks(logins, 100)) {
        const url = new URL("https://api.twitch.tv/helix/streams");
        url.searchParams.set("first", "100");
        for (const login of part) url.searchParams.append("user_login", login);
        found.push(
          ...readTwitch(await getJson(url, twitch, { "Client-Id": env.TWITCH_CLIENT_ID ?? "" })),
        );
      }
    } else {
      for (const part of chunks(logins, 50)) {
        const url = new URL("https://api.kick.com/public/v1/channels");
        for (const slug of part) url.searchParams.append("slug", slug);
        found.push(...readKick(await getJson(url, kick)));
      }
    }
    return Object.fromEntries(found);
  };
}
