import { appOrigin } from "@/lib/auth/http";
import { beginDiscord, discordConfigured } from "@/lib/featured/discord";

export async function GET(request: Request) {
  const origin = appOrigin(request);
  if (!discordConfigured()) return Response.redirect(new URL("/featured?error=setup", origin));
  return Response.redirect(await beginDiscord(origin));
}
