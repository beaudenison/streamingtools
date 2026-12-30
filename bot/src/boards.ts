import { createHash } from "node:crypto";
import type { Client, GuildTextBasedChannel, Message, MessageCreateOptions } from "discord.js";
import { MessageFlags } from "discord.js";
import {
  planBoard,
  type BoardReport,
  type BoardSettings,
  type LiveMap,
  type LiveStreamer,
} from "../../lib/featured/board.ts";
import { liveText, renderBoard } from "./render.ts";
import type { BoardState, State } from "./state.ts";
import { liveChanges } from "./tracker.ts";

const imageFreshMs = 5 * 60_000;
const imageMax = 5 * 1024 * 1024;
const unknownMessage = 10008;
const unknownChannel = 10003;

type Image = { data: Buffer; name: string; at: number };

function code(error: unknown) {
  return Number((error as { code?: unknown })?.code) || 0;
}

export function explain(error: unknown) {
  switch (code(error)) {
    case 50001:
      return "The bot can’t see the board channel. Give it View Channel there.";
    case 50013:
      return "The bot can’t post in the board channel. It needs Send Messages, Embed Links, Attach Files, and Read Message History.";
    case unknownChannel:
      return "The board channel was deleted. Pick another one.";
    default:
      return "Discord did not accept the board. The bot will try again.";
  }
}

export async function fetchImage(url: string): Promise<{ data: Buffer; type: string } | null> {
  if (!url.startsWith("https://")) return null;
  const fresh = new URL(url);
  fresh.searchParams.set("t", String(Math.floor(Date.now() / 60_000)));
  try {
    // Twitch redirects to a grey placeholder until the first screenshot exists.
    const response = await fetch(fresh, {
      redirect: url.includes("jtvnw.net") ? "manual" : "follow",
      signal: AbortSignal.timeout(15_000),
    });
    const type = /^image\/(jpeg|png|webp)/.exec(response.headers.get("content-type") ?? "")?.[1];
    if (!response.ok || !type) return null;
    const data = Buffer.from(await response.arrayBuffer());
    return data.length && data.length <= imageMax ? { data, type: type.replace("jpeg", "jpg") } : null;
  } catch {
    return null;
  }
}

export function createBoards(client: Client, state: State) {
  const images = new Map<string, Image>();
  const shown = new Map<string, string>();
  const reports = new Map<string, string>();
  /** Servers whose board still has to move to the bottom. */
  const bumps = new Set<string>();

  async function image(guildId: string, item: LiveStreamer) {
    const key = `${guildId}:${item.streamer.id}`;
    const current = images.get(key);
    if (current && Date.now() - current.at < imageFreshMs) return current;
    const got = item.thumbnail ? await fetchImage(item.thumbnail) : null;
    if (!got) return current ?? null;
    const at = Date.now();
    const next = { data: got.data, name: `live-${item.streamer.id}-${at}.${got.type}`, at };
    images.set(key, next);
    return next;
  }

  async function textChannel(id: string): Promise<GuildTextBasedChannel> {
    const channel = await client.channels.fetch(id);
    if (!channel?.isSendable() || channel.isDMBased()) {
      throw Object.assign(new Error("not a text channel"), { code: 50013 });
    }
    return channel;
  }

  async function remove(channelId: string, messageId: string) {
    if (!channelId || !messageId) return;
    try {
      await (await textChannel(channelId)).messages.delete(messageId);
    } catch {
      // Already gone, or no longer reachable.
    }
  }

  /** Finds this bot's board after its state file was lost, so it does not post a second one. */
  async function findOld(channel: GuildTextBasedChannel): Promise<Message | null> {
    const recent = await channel.messages.fetch({ limit: 50 });
    return (
      recent.find(
        (item) =>
          item.author.id === client.user?.id &&
          item.flags.has(MessageFlags.IsComponentsV2) &&
          !item.interactionMetadata,
      ) ?? null
    );
  }

  /** Edits the board where it is. `bump` posts it again as the newest message instead. */
  async function post(
    board: BoardState,
    channelId: string,
    payload: MessageCreateOptions,
    bump: boolean,
  ) {
    const channel = await textChannel(channelId);
    if (!board.messageId) board.messageId = (await findOld(channel))?.id ?? "";
    if (board.messageId && !bump) {
      try {
        await channel.messages.edit(board.messageId, {
          components: payload.components,
          files: payload.files,
          attachments: [],
          flags: MessageFlags.IsComponentsV2,
          allowedMentions: { parse: [] },
        });
        return;
      } catch (error) {
        if (code(error) !== unknownMessage) throw error;
        board.messageId = "";
      }
    }
    // Sent before the old one is deleted, so a failed send never leaves the channel without a board.
    const old = board.messageId;
    board.messageId = (await channel.send(payload)).id;
    await remove(channelId, old);
  }

  /** Discord notifies about a board as "sent an image", so a line of text says who went live. */
  async function announce(
    board: BoardState,
    settings: BoardSettings,
    changes: ReturnType<typeof liveChanges>,
  ) {
    for (const id of changes.ended) {
      await remove(board.pingChannelId, board.online[id]);
      delete board.online[id];
    }
    for (const item of changes.started) {
      // Recorded first, so a failed message is skipped instead of sent again every minute.
      board.online[item.streamer.id] = "";
      if (!changes.fresh.includes(item)) continue;
      const channel = await textChannel(settings.channelId);
      const sent = await channel.send({
        content: liveText(settings.pingRoleId, item),
        flags: MessageFlags.SuppressEmbeds,
        allowedMentions: settings.pingRoleId ? { roles: [settings.pingRoleId] } : { parse: [] },
      });
      board.online[item.streamer.id] = sent.id;
      board.pingChannelId = settings.channelId;
    }
  }

  /** Returns a report when what the dashboard should show has changed. */
  async function sync(
    guildId: string,
    settings: BoardSettings,
    live: LiveMap,
    force = false,
  ): Promise<BoardReport | null> {
    const board = (state.boards[guildId] ??= {
      channelId: "",
      messageId: "",
      pingChannelId: "",
      online: {},
    });
    let error = "";

    if (board.channelId !== settings.channelId) {
      await remove(board.channelId, board.messageId);
      board.channelId = settings.channelId;
      board.messageId = "";
      shown.delete(guildId);
    }

    const plan = planBoard(settings.streamers, live);
    if (settings.channelId) {
      try {
        const files: Array<{ attachment: Buffer; name: string }> = [];
        const names: Record<string, string> = {};
        for (const item of plan.featured) {
          const got = await image(guildId, item);
          if (!got) continue;
          names[item.streamer.id] = got.name;
          files.push({ attachment: got.data, name: got.name });
        }
        const components = renderBoard(settings, plan, names);
        // Image names carry their time, so a new screenshot also changes the hash.
        const hash = createHash("sha256").update(JSON.stringify(components)).digest("hex");
        // In a busy channel an edit goes unseen, so a new stream moves the board to the bottom.
        const changes = liveChanges(settings, live, board.online, Date.now());
        if (changes.fresh.length) bumps.add(guildId);
        // Sent first, so it reads as the caption of the board below it.
        await announce(board, settings, changes);
        const bump = bumps.has(guildId);
        if (force || bump || shown.get(guildId) !== hash) {
          await post(
            board,
            settings.channelId,
            {
              components: components as unknown as MessageCreateOptions["components"],
              files,
              // Silent, because the line above already notified people.
              flags: [MessageFlags.IsComponentsV2, MessageFlags.SuppressNotifications],
              allowedMentions: { parse: [] },
            },
            bump,
          );
          shown.set(guildId, hash);
          bumps.delete(guildId);
        }
      } catch (cause) {
        error = explain(cause);
        shown.delete(guildId);
        console.error(`board ${guildId}:`, cause instanceof Error ? cause.message : cause);
      }
    }

    const keep = new Set(plan.featured.map((item) => `${guildId}:${item.streamer.id}`));
    for (const key of images.keys()) {
      if (key.startsWith(`${guildId}:`) && !keep.has(key)) images.delete(key);
    }

    const report: BoardReport = {
      error,
      live: [...plan.featured, ...plan.more].map((item) => ({
        id: item.streamer.id,
        platforms: item.live.map((on) => on.platform),
        title: item.title,
        game: item.game,
        thumbnail: item.thumbnail,
        startedAt: item.startedAt,
      })),
    };
    const text = JSON.stringify(report);
    if (reports.get(guildId) === text) return null;
    reports.set(guildId, text);
    return report;
  }

  return {
    sync,
    /** Report again next time, because the site did not get the last one. */
    unreported: (guildId: string) => reports.delete(guildId),
    /** The board message was deleted by hand, so post it again. */
    lost(messageId: string) {
      for (const [guildId, board] of Object.entries(state.boards)) {
        if (board.messageId !== messageId) continue;
        board.messageId = "";
        shown.delete(guildId);
      }
    },
  };
}
