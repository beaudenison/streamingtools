import { authorizeGuild } from "@/lib/featured/discord";
import { readBoard, saveBoard } from "@/lib/featured/store";

const quiet = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const guildId = new URL(request.url).searchParams.get("guild") || "";
  const access = await authorizeGuild(guildId);
  if (!access.guild) {
    return Response.json({ error: access.error }, { status: access.status, headers: quiet });
  }
  return Response.json(await readBoard(guildId), { headers: quiet });
}

export async function PUT(request: Request) {
  const guildId = new URL(request.url).searchParams.get("guild") || "";
  const access = await authorizeGuild(guildId);
  if (!access.guild) {
    return Response.json({ error: access.error }, { status: access.status, headers: quiet });
  }
  const body = (await request.json().catch(() => null)) as
    | { settings?: unknown; revision?: unknown }
    | null;
  if (!body?.settings || !Number.isInteger(body.revision)) {
    return Response.json({ error: "Nothing to save." }, { status: 400, headers: quiet });
  }
  const { status, ...result } = await saveBoard(guildId, body.settings, body.revision as number);
  return Response.json(result, { status, headers: quiet });
}
