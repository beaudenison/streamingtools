// New sign-ins closed when ChatGG replaced Chat Overlay and Alerts. This keeps the ones behind
// overlays already in OBS working.
import { db } from "@/lib/db";
import { decrypt, encrypt } from "@/lib/secret";
import { needsSignIn } from "@/lib/auth/token-error";
import { refreshKick } from "@/lib/auth/kick";
import { refreshTwitch } from "@/lib/auth/twitch";

type Platform = "twitch" | "kick";

type ConnectionRow = {
  id: string;
  platform: Platform;
  access_token_enc: string;
  refresh_token_enc: string;
  expires_at: Date | null;
};

type Tokens = {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date | null;
  scopes: string;
};

async function loadConnection(id: string) {
  const database = await db();
  if (!database) return null;
  const rows = await database<ConnectionRow[]>`
    select id, platform, access_token_enc, refresh_token_enc, expires_at
    from connections
    where id = ${id}
  `;
  return rows[0] ?? null;
}

async function storeTokens(id: string, tokens: Tokens) {
  const database = await db();
  if (!database) return;
  await database`
    update connections set
      access_token_enc = ${encrypt(tokens.accessToken)},
      refresh_token_enc = ${encrypt(tokens.refreshToken)},
      expires_at = ${tokens.expiresAt},
      scopes = ${tokens.scopes},
      needs_reauth = false
    where id = ${id}
  `;
}

async function accessToken(id: string, withinMs = 5 * 60 * 1000) {
  const row = await loadConnection(id);
  if (!row) return null;
  const expires = row.expires_at ? new Date(row.expires_at).getTime() : 0;
  if (expires > Date.now() + withinMs) {
    try {
      return decrypt(row.access_token_enc);
    } catch {
      return null;
    }
  }
  try {
    const refreshToken = decrypt(row.refresh_token_enc);
    const tokens =
      row.platform === "twitch" ? await refreshTwitch(refreshToken) : await refreshKick(refreshToken);
    await storeTokens(id, tokens);
    return tokens.accessToken;
  } catch (error) {
    // After a network blip the next cron run retries. Only a rejected refresh token stops it.
    if (!needsSignIn(error)) return null;
    const database = await db();
    if (database) {
      await database`
        update connections set needs_reauth = true, last_error = 'Connect again to refresh this channel.'
        where id = ${id}
      `;
    }
    return null;
  }
}

export async function refreshDue(withinMs: number) {
  const database = await db();
  if (!database) return;
  const soon = new Date(Date.now() + withinMs);
  const rows = await database<{ id: string }[]>`
    select id from connections
    where needs_reauth = false
      and (expires_at is null or expires_at < ${soon})
  `;
  for (const row of rows) await accessToken(row.id, withinMs);
}

export async function pruneExpired() {
  const database = await db();
  if (!database) return;
  await database`delete from sessions where expires_at < now()`;
  await database`delete from oauth_states where expires_at < now()`;
  await database`delete from featured_sessions where expires_at < now()`;
}
