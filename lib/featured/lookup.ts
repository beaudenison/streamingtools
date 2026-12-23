import { twitchAppToken } from "@/lib/auth/twitch";
import { cleanLogin, type Platform } from "@/lib/featured/board";

let kickToken: { token: string; expires: number } | null = null;

async function kickAppToken() {
  if (kickToken && kickToken.expires > Date.now() + 60_000) return kickToken.token;
  const response = await fetch("https://id.kick.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.KICK_CLIENT_ID || "",
      client_secret: process.env.KICK_CLIENT_SECRET || "",
    }),
  });
  if (!response.ok) throw new Error(`Kick app token ${response.status}`);
  const data = (await response.json()) as { access_token?: string; expires_in?: number | string };
  if (!data.access_token) throw new Error("Kick app token missing");
  kickToken = {
    token: data.access_token,
    expires: Date.now() + (Number(data.expires_in) || 3600) * 1000,
  };
  return kickToken.token;
}

async function kickSlug(slug: string) {
  const url = new URL("https://api.kick.com/public/v1/channels");
  url.searchParams.set("slug", slug);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${await kickAppToken()}` },
    cache: "no-store",
  });
  if (response.status === 404 || response.status === 400) return "";
  if (!response.ok) throw new Error(`Kick channel ${response.status}`);
  const data = (await response.json()) as { data?: Array<{ slug?: string }> };
  return data.data?.[0]?.slug?.toLowerCase() || "";
}

/** The channel as the platform spells it, or null when there is no such channel. */
export async function findChannel(platform: Platform, value: string) {
  const login = cleanLogin(platform, value);
  if (!login) return null;
  if (platform === "kick") {
    // Kick writes underscores in a username as dashes in the link.
    const slug =
      (await kickSlug(login)) || (login.includes("_") ? await kickSlug(login.replace(/_/g, "-")) : "");
    return slug ? { login: slug, name: slug } : null;
  }
  const url = new URL("https://api.twitch.tv/helix/users");
  url.searchParams.set("login", login);
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${await twitchAppToken()}`,
      "Client-Id": process.env.TWITCH_CLIENT_ID || "",
    },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Twitch user ${response.status}`);
  const data = (await response.json()) as {
    data?: Array<{ login?: string; display_name?: string }>;
  };
  const user = data.data?.[0];
  return user?.login ? { login: user.login, name: user.display_name || user.login } : null;
}
