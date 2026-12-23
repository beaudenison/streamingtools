import { allowed, discordViewer, inviteUrl, managedGuilds } from "@/lib/featured/discord";
import { installedGuilds } from "@/lib/featured/store";

const quiet = { "Cache-Control": "no-store" };

export async function GET() {
  const me = await discordViewer();
  if (!me) return Response.json({ signedIn: false }, { headers: quiet });
  const base = { signedIn: true, id: me.id, name: me.name, allowed: allowed(me.id) };
  if (!base.allowed) return Response.json({ ...base, servers: [] }, { headers: quiet });
  const guilds = await managedGuilds();
  if (!guilds) {
    return Response.json({ error: "Discord did not answer. Try again." }, { status: 503, headers: quiet });
  }
  const installed = await installedGuilds(guilds.map((item) => item.id));
  const servers = guilds
    .map((item) => ({ ...item, installed: installed.has(item.id), invite: inviteUrl(item.id) }))
    .sort((a, b) => Number(b.installed) - Number(a.installed) || a.name.localeCompare(b.name));
  return Response.json({ ...base, servers }, { headers: quiet });
}
