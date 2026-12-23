import path from "node:path";
import {
  ChannelType,
  Client,
  Events,
  GatewayIntentBits,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
} from "discord.js";
import type { BoardReport, Platform } from "../../lib/featured/board.ts";
import { createBoards } from "./boards.ts";
import { createPlatforms } from "./platforms.ts";
import { createSite, type GuildReport } from "./site.ts";
import { loadState, saveState } from "./state.ts";
import { liveMap, track } from "./tracker.ts";

const required = [
  "DISCORD_TOKEN",
  "FEATURED_BOT_KEY",
  "TWITCH_CLIENT_ID",
  "TWITCH_CLIENT_SECRET",
  "KICK_CLIENT_ID",
  "KICK_CLIENT_SECRET",
];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Missing in .env: ${missing.join(", ")}`);
  process.exit(1);
}

const siteUrl = process.env.SITE_URL || "https://www.streamingtools.xyz";
const statePath = process.env.STATE_PATH || path.join(import.meta.dirname, "..", "state.json");
const tickMs = 30_000;
const pollMs = 60_000;

const state = await loadState(statePath);
const site = createSite(siteUrl, process.env.FEATURED_BOT_KEY ?? "");
const fetchLive = createPlatforms(process.env);
const client = new Client({
  // Messages are only needed to notice a deleted board. Their content is never read.
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});
const boards = createBoards(client, state);

let polledAt = 0;
let polledFor = "";
let answered = state.config?.askedAt ?? 0;
let sentGuilds = "";
const forced = new Set<string>();

function warn(what: string, error: unknown) {
  console.error(`${what}:`, error instanceof Error ? error.message : error);
}

function guildReports(): GuildReport[] {
  return [...client.guilds.cache.values()]
    .filter((guild) => guild.available)
    .map((guild) => ({
      id: guild.id,
      name: guild.name,
      channels: guild.channels.cache
        .filter((channel) => {
          if (channel.type !== ChannelType.GuildText && channel.type !== ChannelType.GuildAnnouncement) {
            return false;
          }
          const me = guild.members.me;
          return Boolean(
            me &&
              channel
                .permissionsFor(me)
                .has([
                  PermissionFlagsBits.ViewChannel,
                  PermissionFlagsBits.SendMessages,
                  PermissionFlagsBits.EmbedLinks,
                  PermissionFlagsBits.AttachFiles,
                  PermissionFlagsBits.ReadMessageHistory,
                ]),
          );
        })
        .map((channel) => ({ id: channel.id, name: channel.name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      roles: guild.roles.cache
        .filter((role) => role.id !== guild.id && !role.managed)
        .map((role) => ({ id: role.id, name: role.name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }));
}

async function poll() {
  const names: Record<Platform, Set<string>> = { twitch: new Set(), kick: new Set() };
  for (const { guildId, settings } of state.config?.boards ?? []) {
    if (!client.guilds.cache.has(guildId)) continue;
    for (const streamer of settings.streamers) {
      if (streamer.twitch) names.twitch.add(streamer.twitch);
      if (streamer.kick) names.kick.add(streamer.kick);
    }
  }
  const wanted = JSON.stringify([[...names.twitch], [...names.kick]]);
  // A newly added streamer is checked right away.
  if (Date.now() - polledAt < pollMs - 1_000 && wanted === polledFor) return;
  polledAt = Date.now();
  polledFor = wanted;
  await Promise.all(
    (["twitch", "kick"] as const).map(async (platform) => {
      const logins = [...names[platform]];
      try {
        const live = logins.length ? await fetchLive(platform, logins) : {};
        state.tracked = track(state.tracked, platform, logins, live);
      } catch (error) {
        warn(platform, error);
      }
    }),
  );
}

async function tick() {
  try {
    state.config = await site.config();
  } catch (error) {
    warn("config", error);
  }
  if (!state.config) return;
  await poll();

  const live = liveMap(state.tracked);
  const changed: Record<string, BoardReport> = {};
  for (const { guildId, settings } of state.config.boards) {
    if (!client.guilds.cache.has(guildId)) continue;
    const force = forced.delete(guildId);
    const report = await boards.sync(guildId, settings, live, force);
    if (report) changed[guildId] = report;
  }
  await saveState(statePath, state).catch((error) => warn("state", error));

  // The site hears from the bot only when something changed or a dashboard asked.
  const guilds = guildReports();
  const guildText = JSON.stringify(guilds);
  const sendGuilds = guildText !== sentGuilds && client.guilds.cache.every((guild) => guild.available);
  const { askedAt } = state.config;
  if (!sendGuilds && !Object.keys(changed).length && askedAt === answered) return;
  try {
    await site.report({ ...(sendGuilds ? { guilds } : {}), boards: changed });
    if (sendGuilds) sentGuilds = guildText;
    answered = askedAt;
  } catch (error) {
    warn("report", error);
    for (const guildId of Object.keys(changed)) boards.unreported(guildId);
  }
}

async function loop() {
  for (;;) {
    const started = Date.now();
    await tick().catch((error) => warn("tick", error));
    await new Promise((resolve) => setTimeout(resolve, Math.max(1_000, tickMs - (Date.now() - started))));
  }
}

// Registered for every server at once. Discord only counts global commands for its App Directory.
async function addCommands(ready: Client<true>) {
  try {
    await ready.application.commands.set([
      {
        name: "notis",
        description: "Streamer Notis board",
        contexts: [InteractionContextType.Guild],
        defaultMemberPermissions: PermissionFlagsBits.ManageGuild,
        options: [
          { type: 1, name: "refresh", description: "Redraw the board now" },
          { type: 1, name: "dashboard", description: "Get the link to manage the board" },
        ],
      },
    ]);
    // Older versions added the command per server, which would now show it twice.
    for (const guild of ready.guilds.cache.values()) await guild.commands.set([]);
  } catch (error) {
    warn("commands", error);
  }
}

client.on(Events.MessageDelete, (message) => boards.lost(message.id));
client.on(Events.Error, (error) => warn("discord", error));
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== "notis") return;
  const refresh = interaction.options.getSubcommand() === "refresh";
  if (refresh && interaction.guildId) forced.add(interaction.guildId);
  await interaction
    .reply({
      content: refresh
        ? "The board will redraw within 30 seconds."
        : `${siteUrl}/streamer-notis`,
      flags: MessageFlags.Ephemeral,
    })
    .catch((error) => warn("reply", error));
});
client.once(Events.ClientReady, async (ready) => {
  console.log(`Signed in as ${ready.user.tag} in ${ready.guilds.cache.size} server(s)`);
  await addCommands(ready);
  void loop();
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, async () => {
    await saveState(statePath, state).catch(() => undefined);
    await client.destroy();
    process.exit(0);
  });
}

await client.login(process.env.DISCORD_TOKEN);
