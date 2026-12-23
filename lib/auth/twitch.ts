import { TokenError } from "@/lib/auth/token-error";

const twitchScopes = [
  "moderator:read:followers",
  "channel:read:subscriptions",
  "bits:read",
];

export type TokenBundle = {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date | null;
  scopes: string;
};

function clientId() {
  return process.env.TWITCH_CLIENT_ID || "";
}

function clientSecret() {
  return process.env.TWITCH_CLIENT_SECRET || "";
}

function form(body: Record<string, string>) {
  return new URLSearchParams(body);
}

async function readToken(response: Response): Promise<TokenBundle> {
  if (!response.ok) throw new TokenError(`Twitch token ${response.status}`, response.status);
  const data = (await response.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string[];
  };
  if (!data.access_token || !data.refresh_token) throw new Error("Twitch token missing");
  const expiresAt =
    typeof data.expires_in === "number"
      ? new Date(Date.now() + data.expires_in * 1000)
      : null;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt,
    scopes: (data.scope ?? twitchScopes).join(" "),
  };
}

export async function refreshTwitch(refreshToken: string) {
  const response = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form({
      client_id: clientId(),
      client_secret: clientSecret(),
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  return readToken(response);
}

let appToken: { token: string; expires: number } | null = null;

export async function twitchAppToken() {
  if (appToken && appToken.expires > Date.now() + 60_000) return appToken.token;
  const response = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form({
      client_id: clientId(),
      client_secret: clientSecret(),
      grant_type: "client_credentials",
    }),
  });
  if (!response.ok) throw new Error(`Twitch app token ${response.status}`);
  const data = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) throw new Error("Twitch app token missing");
  appToken = {
    token: data.access_token,
    expires: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  return appToken.token;
}
