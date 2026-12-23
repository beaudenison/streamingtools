import type { BoardReport } from "../../lib/featured/board.ts";
import type { SiteConfig } from "./state.ts";

type Named = { id: string; name: string };
export type GuildReport = Named & { channels: Named[]; roles: Named[] };

export function createSite(origin: string, key: string) {
  async function call(path: string, body?: unknown) {
    const response = await fetch(new URL(path, origin), {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${key}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      // A redirect would drop the key. SITE_URL has to be the final address.
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`site ${path} ${response.status}`);
    return response.json();
  }
  return {
    config: () => call("/api/featured/bot/config") as Promise<SiteConfig>,
    report: (body: { guilds?: GuildReport[]; boards?: Record<string, BoardReport> }) =>
      call("/api/featured/bot/report", body),
  };
}
