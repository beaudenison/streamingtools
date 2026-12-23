import { appOrigin } from "@/lib/auth/http";
import { finishDiscord } from "@/lib/featured/discord";

export async function GET(request: Request) {
  const origin = appOrigin(request);
  const url = new URL(request.url);
  const back = (path: string) => Response.redirect(new URL(path, origin));
  if (url.searchParams.get("error")) return back("/streamer-notis?error=denied");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state) return back("/streamer-notis?error=failed");
  const ok = await finishDiscord({ origin, code, state }).catch(() => false);
  return back(ok ? "/streamer-notis" : "/streamer-notis?error=failed");
}
