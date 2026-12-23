import { appOrigin } from "@/lib/auth/http";
import { closeDiscord } from "@/lib/featured/discord";

export async function POST(request: Request) {
  await closeDiscord();
  return Response.redirect(new URL("/featured", appOrigin(request)), 303);
}
