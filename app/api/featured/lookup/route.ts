import { allowed, discordViewer } from "@/lib/featured/discord";
import { findChannel } from "@/lib/featured/lookup";

const quiet = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const me = await discordViewer();
  if (!me || !allowed(me.id)) {
    return Response.json({ error: "Sign in with Discord." }, { status: 401, headers: quiet });
  }
  const params = new URL(request.url).searchParams;
  const platform = params.get("platform");
  if (platform !== "twitch" && platform !== "kick") {
    return Response.json({ error: "Unknown platform." }, { status: 400, headers: quiet });
  }
  try {
    return Response.json(
      { channel: await findChannel(platform, params.get("login") || "") },
      { headers: quiet },
    );
  } catch {
    const name = platform === "twitch" ? "Twitch" : "Kick";
    return Response.json({ error: `${name} did not answer.` }, { status: 502, headers: quiet });
  }
}
