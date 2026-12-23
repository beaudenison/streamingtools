import { botAuthorized, botConfig } from "@/lib/featured/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!botAuthorized(request)) return new Response("unauthorized", { status: 401 });
  return Response.json(await botConfig(), { headers: { "Cache-Control": "no-store" } });
}
