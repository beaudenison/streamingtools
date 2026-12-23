import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { decrypt, encrypt, randomToken, safeEqual, sha256 } from "@/lib/secret";

const cookieName = "st_discord";
const stateCookie = "st_discord_state";
const api = "https://discord.com/api/v10";
const manageGuild = BigInt(0x20);
const administrator = BigInt(0x8);
const guildsFreshMs = 60_000;

/** View channel, send, embed links, attach files, read history. */
const botPermissions = "117760";

export type Guild = { id: string; name: string };
export type DiscordViewer = { sessionId: string; id: string; name: string };

type SessionRow = {
  id: string;
  discord_user_id: string;
  discord_name: string;
  access_token_enc: string;
  guilds: Guild[] | null;
  guilds_at: Date | null;
};

function clientId() {
  return process.env.DISCORD_CLIENT_ID || "";
}

export function discordConfigured() {
  return Boolean(
    process.env.DATABASE_URL &&
      (process.env.TOKEN_KEY || "").length >= 16 &&
      clientId() &&
      process.env.DISCORD_CLIENT_SECRET,
  );
}

/** Who can manage boards: "*" for everyone, or a list of Discord user ids to limit it. */
export function allowed(discordUserId: string) {
  const list = (process.env.FEATURED_ALLOWED_DISCORD_IDS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return list.includes("*") || list.includes(discordUserId);
}

export function inviteUrl(guildId: string) {
  const url = new URL("https://discord.com/oauth2/authorize");
  url.searchParams.set("client_id", clientId());
  url.searchParams.set("scope", "bot applications.commands");
  url.searchParams.set("permissions", botPermissions);
  url.searchParams.set("guild_id", guildId);
  url.searchParams.set("disable_guild_select", "true");
  return url.toString();
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

function redirectUri(origin: string) {
  return `${origin}/api/featured/auth/callback`;
}

export async function beginDiscord(origin: string) {
  const state = randomToken();
  (await cookies()).set(stateCookie, state, cookieOptions(600));
  const url = new URL("https://discord.com/oauth2/authorize");
  url.searchParams.set("client_id", clientId());
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", redirectUri(origin));
  url.searchParams.set("scope", "identify guilds");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "none");
  return url.toString();
}

export async function finishDiscord(input: { origin: string; code: string; state: string }) {
  const jar = await cookies();
  const expected = jar.get(stateCookie)?.value || "";
  jar.set(stateCookie, "", cookieOptions(0));
  if (!expected || !safeEqual(expected, input.state)) return false;
  const response = await fetch(`${api}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId(),
      client_secret: process.env.DISCORD_CLIENT_SECRET || "",
      grant_type: "authorization_code",
      code: input.code,
      redirect_uri: redirectUri(input.origin),
    }),
  });
  if (!response.ok) return false;
  const token = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!token.access_token) return false;
  const me = await fetch(`${api}/users/@me`, {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!me.ok) return false;
  const user = (await me.json()) as { id?: string; username?: string; global_name?: string };
  const database = await db();
  if (!database || !user.id) return false;
  const session = randomToken();
  // The session ends with the Discord token, so there is nothing to refresh.
  const seconds = Math.min(token.expires_in ?? 86_400, 7 * 86_400);
  await database`
    insert into featured_sessions (
      id, token_hash, discord_user_id, discord_name, access_token_enc, expires_at
    ) values (
      ${crypto.randomUUID()}, ${sha256(session)}, ${user.id},
      ${(user.global_name || user.username || "Discord").slice(0, 64)},
      ${encrypt(token.access_token)}, ${new Date(Date.now() + seconds * 1000)}
    )
  `;
  jar.set(cookieName, session, cookieOptions(seconds));
  return true;
}

async function sessionRow() {
  const database = await db();
  const token = (await cookies()).get(cookieName)?.value;
  if (!database || !token) return null;
  const rows = await database<SessionRow[]>`
    select id, discord_user_id, discord_name, access_token_enc, guilds, guilds_at
    from featured_sessions
    where token_hash = ${sha256(token)} and expires_at > now()
  `;
  return rows[0] ?? null;
}

export async function discordViewer(): Promise<DiscordViewer | null> {
  const row = await sessionRow();
  return row ? { sessionId: row.id, id: row.discord_user_id, name: row.discord_name } : null;
}

export async function closeDiscord() {
  const row = await sessionRow();
  const database = await db();
  if (row && database) {
    await database`delete from featured_sessions where id = ${row.id}`;
    try {
      await fetch(`${api}/oauth2/token/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId(),
          client_secret: process.env.DISCORD_CLIENT_SECRET || "",
          token: decrypt(row.access_token_enc),
        }),
      });
    } catch {
      // The local session is already gone. The token expires by itself.
    }
  }
  (await cookies()).set(cookieName, "", cookieOptions(0));
}

/**
 * Servers this person can manage, asked from Discord at most once a minute.
 * Returns null when Discord cannot confirm it, so callers refuse the change.
 */
export async function managedGuilds(): Promise<Guild[] | null> {
  const row = await sessionRow();
  const database = await db();
  if (!row || !database) return null;
  if (row.guilds && row.guilds_at && Date.now() - new Date(row.guilds_at).getTime() < guildsFreshMs) {
    return row.guilds;
  }
  const response = await fetch(`${api}/users/@me/guilds`, {
    headers: { Authorization: `Bearer ${decrypt(row.access_token_enc)}` },
    cache: "no-store",
  }).catch(() => null);
  if (!response?.ok) return null;
  const list = (await response.json()) as Array<{
    id: string;
    name: string;
    owner?: boolean;
    permissions?: string;
  }>;
  const guilds = list
    .filter((item) => {
      const bits = BigInt(item.permissions || "0");
      return item.owner || (bits & (manageGuild | administrator)) !== BigInt(0);
    })
    .map((item) => ({ id: item.id, name: item.name }));
  await database`
    update featured_sessions
    set guilds = ${database.json(guilds)}, guilds_at = now()
    where id = ${row.id}
  `;
  return guilds;
}

/** Every dashboard read and write of a server goes through this. */
export async function authorizeGuild(guildId: string) {
  const me = await discordViewer();
  if (!me) return { status: 401, error: "Sign in with Discord.", guild: null };
  if (!allowed(me.id)) return { status: 403, error: "This Discord account can’t manage boards.", guild: null };
  const guilds = await managedGuilds();
  if (!guilds) return { status: 503, error: "Discord did not answer. Try again.", guild: null };
  const guild = guilds.find((item) => item.id === guildId);
  if (!guild) return { status: 403, error: "You need Manage Server there.", guild: null };
  return { status: 200, error: "", guild };
}
