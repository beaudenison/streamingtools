import { TokenError } from "@/lib/auth/token-error";

const kickScopes = ["user:read", "events:subscribe"];

export type KickToken = {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date | null;
  scopes: string;
};

function clientId() {
  return process.env.KICK_CLIENT_ID || "";
}

function clientSecret() {
  return process.env.KICK_CLIENT_SECRET || "";
}

async function readToken(response: Response, fallbackRefresh: string): Promise<KickToken> {
  if (!response.ok) throw new TokenError(`Kick token ${response.status}`, response.status);
  const data = (await response.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
  };
  if (!data.access_token) throw new Error("Kick token missing");
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || fallbackRefresh,
    expiresAt:
      typeof data.expires_in === "number"
        ? new Date(Date.now() + data.expires_in * 1000)
        : null,
    scopes: data.scope || kickScopes.join(" "),
  };
}

export async function refreshKick(refreshToken: string) {
  const response = await fetch("https://id.kick.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId(),
      client_secret: clientSecret(),
      refresh_token: refreshToken,
    }),
  });
  return readToken(response, refreshToken);
}

let kickKey: { pem: string; expires: number } | null = null;

export async function kickPublicKey() {
  if (kickKey && kickKey.expires > Date.now()) return kickKey.pem;
  const response = await fetch("https://api.kick.com/public/v1/public-key");
  if (!response.ok) throw new Error(`Kick public key ${response.status}`);
  const raw = await response.text();
  let pem = raw.trim();
  if (pem.startsWith("{")) {
    const parsed = JSON.parse(pem) as { data?: unknown; public_key?: unknown };
    const data = parsed.data;
    if (typeof data === "string") pem = data;
    else if (data && typeof data === "object" && typeof (data as { public_key?: unknown }).public_key === "string") {
      pem = (data as { public_key: string }).public_key;
    } else if (typeof parsed.public_key === "string") pem = parsed.public_key;
  }
  if (!pem.includes("BEGIN")) throw new Error("Kick public key missing");
  kickKey = { pem, expires: Date.now() + 60 * 60 * 1000 };
  return pem;
}
