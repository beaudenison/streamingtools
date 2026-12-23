import { botAuthorized, saveReport } from "@/lib/featured/store";

export async function POST(request: Request) {
  if (!botAuthorized(request)) return new Response("unauthorized", { status: 401 });
  await saveReport(await request.json().catch(() => null));
  return Response.json({ ok: true });
}
