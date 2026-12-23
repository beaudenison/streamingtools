import { revalidateTag, unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { safeEqual } from "@/lib/secret";
import {
  defaultBoard,
  isSnowflake,
  sanitizeBoard,
  type BoardReport,
  type BoardSettings,
} from "@/lib/featured/board";

export type Named = { id: string; name: string };
const configTag = "featured-config";

export function botAuthorized(request: Request) {
  const key = process.env.FEATURED_BOT_KEY || "";
  const header = request.headers.get("authorization") || "";
  return key.length >= 32 && safeEqual(header, `Bearer ${key}`);
}

// The bot asks for this twice a minute. Serving it from cache lets the database sleep.
export const botConfig = unstable_cache(
  async () => {
    const database = await db();
    if (!database) throw new Error("database missing");
    const boards = await database<{ guild_id: string; settings: unknown }[]>`
      select guild_id, settings from featured_boards order by guild_id
    `;
    const bot = await database<{ asked_at: Date | null }[]>`
      select asked_at from featured_bot where id = 1
    `;
    return {
      askedAt: bot[0]?.asked_at ? new Date(bot[0].asked_at).getTime() : 0,
      boards: boards.map((row) => ({
        guildId: row.guild_id,
        settings: sanitizeBoard(row.settings),
      })),
    };
  },
  [configTag],
  { tags: [configTag], revalidate: 3600 },
);

/** Is the bot there? Opening the dashboard asks, and the bot answers on its next check. */
async function askBot() {
  const database = await db();
  if (!database) return { online: false, seenAt: null };
  const asked = await database<{ id: number }[]>`
    insert into featured_bot (id, asked_at) values (1, now())
    on conflict (id) do update set asked_at = now()
    where (featured_bot.seen_at is null or featured_bot.seen_at < now() - interval '60 seconds')
      and (featured_bot.asked_at is null or featured_bot.asked_at < now() - interval '45 seconds')
    returning id
  `;
  if (asked.length) revalidateTag(configTag);
  const rows = await database<{ seen_at: Date | null }[]>`
    select seen_at from featured_bot where id = 1
  `;
  const seen = rows[0]?.seen_at ? new Date(rows[0].seen_at).getTime() : 0;
  return { online: seen > Date.now() - 150_000, seenAt: seen || null };
}

export async function readBoard(guildId: string) {
  const database = await db();
  if (!database) throw new Error("database missing");
  const boards = await database<{ settings: unknown; revision: number }[]>`
    select settings, revision from featured_boards where guild_id = ${guildId}
  `;
  const guilds = await database<{ channels: Named[]; roles: Named[]; report: BoardReport | null }[]>`
    select channels, roles, report from featured_guilds where guild_id = ${guildId}
  `;
  return {
    settings: boards[0] ? sanitizeBoard(boards[0].settings) : defaultBoard,
    revision: boards[0]?.revision ?? 0,
    installed: Boolean(guilds[0]),
    channels: guilds[0]?.channels ?? [],
    roles: guilds[0]?.roles ?? [],
    report: guilds[0]?.report ?? null,
    bot: await askBot(),
  };
}

export async function installedGuilds(ids: string[]) {
  const database = await db();
  if (!database || !ids.length) return new Set<string>();
  const rows = await database<{ guild_id: string }[]>`
    select guild_id from featured_guilds where guild_id = any(${ids})
  `;
  return new Set(rows.map((row) => row.guild_id));
}

export async function saveBoard(guildId: string, value: unknown, revision: number) {
  const database = await db();
  if (!database) throw new Error("database missing");
  const settings: BoardSettings = sanitizeBoard(value);
  const guilds = await database<{ channels: Named[]; roles: Named[] }[]>`
    select channels, roles from featured_guilds where guild_id = ${guildId}
  `;
  // Only a channel and role the bot reported for this same server are accepted.
  if (settings.channelId && !guilds[0]?.channels.some((item) => item.id === settings.channelId)) {
    return { error: "The bot can’t post in that channel.", status: 400 };
  }
  if (settings.pingRoleId && !guilds[0]?.roles.some((item) => item.id === settings.pingRoleId)) {
    return { error: "That role is not in this server.", status: 400 };
  }
  const rows =
    revision === 0
      ? await database<{ revision: number }[]>`
          insert into featured_boards (guild_id, settings)
          values (${guildId}, ${database.json(settings)})
          on conflict (guild_id) do nothing
          returning revision
        `
      : await database<{ revision: number }[]>`
          update featured_boards
          set settings = ${database.json(settings)}, revision = revision + 1, updated_at = now()
          where guild_id = ${guildId} and revision = ${revision}
          returning revision
        `;
  if (!rows[0]) {
    return { error: "Someone else changed this board. Reload to see it.", status: 409 };
  }
  revalidateTag(configTag);
  return { settings, revision: rows[0].revision, status: 200 };
}

function named(value: unknown): Named[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => isSnowflake(item?.id) && typeof item?.name === "string")
    .slice(0, 500)
    .map((item) => ({ id: item.id, name: item.name.slice(0, 100) }));
}

export async function saveReport(value: unknown) {
  const database = await db();
  if (!database) throw new Error("database missing");
  const body = (value && typeof value === "object" ? value : {}) as {
    guilds?: Array<{ id?: unknown; name?: unknown; channels?: unknown; roles?: unknown }>;
    boards?: Record<string, BoardReport>;
  };
  await database`
    insert into featured_bot (id, seen_at) values (1, now())
    on conflict (id) do update set seen_at = now()
  `;
  if (Array.isArray(body.guilds)) {
    const ids: string[] = [];
    for (const guild of body.guilds) {
      if (!isSnowflake(guild.id)) continue;
      ids.push(guild.id);
      await database`
        insert into featured_guilds (guild_id, name, channels, roles)
        values (
          ${guild.id}, ${String(guild.name ?? "").slice(0, 100)},
          ${database.json(named(guild.channels))}, ${database.json(named(guild.roles))}
        )
        on conflict (guild_id) do update set
          name = excluded.name, channels = excluded.channels,
          roles = excluded.roles, updated_at = now()
      `;
    }
    // The list is complete, so a server that is missing has removed the bot.
    await database`delete from featured_guilds where not (guild_id = any(${ids}))`;
  }
  for (const [guildId, report] of Object.entries(body.boards ?? {})) {
    if (!isSnowflake(guildId)) continue;
    await database`
      update featured_guilds set report = ${database.json(report)}, updated_at = now()
      where guild_id = ${guildId}
    `;
  }
}
