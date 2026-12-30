import {
  channelUrl,
  type BoardPlan,
  type BoardSettings,
  type LiveStreamer,
  type Platform,
  type Streamer,
} from "../../lib/featured/board.ts";

const label: Record<Platform, string> = { twitch: "Twitch", kick: "Kick" };
/** Discord allows 4,000 characters across the whole message. */
const textLimit = 3_900;

const type = { row: 1, button: 2, text: 10, gallery: 12, separator: 14, container: 17 } as const;

export type Component = {
  type: number;
  components?: Component[];
  content?: string;
  [key: string]: unknown;
};

export function escape(value: string) {
  return value.replace(/\s+/g, " ").replace(/([\\*_~`|<>#[\]()@:-])/g, "\\$1");
}

function clip(value: string, max: number) {
  const letters = [...value];
  return letters.length > max ? `${letters.slice(0, max - 1).join("")}…` : value;
}

function login(streamer: Streamer, platform: Platform) {
  return platform === "twitch" ? streamer.twitch : streamer.kick;
}

function detail(item: LiveStreamer) {
  const parts = [];
  if (item.game) parts.push(escape(clip(item.game, 60)));
  if (item.startedAt) parts.push(`started <t:${Math.floor(item.startedAt / 1000)}:R>`);
  return parts.join(" · ");
}

function links(item: LiveStreamer) {
  return item.live
    .map((on) => `[${label[on.platform]}](${channelUrl(on.platform, login(item.streamer, on.platform))})`)
    .join(" · ");
}

function homeLink(streamer: Streamer) {
  const platform = streamer.twitch ? "twitch" : "kick";
  return `[${escape(streamer.name)}](${channelUrl(platform, login(streamer, platform))})`;
}

/** Joins as many parts as fit, then says how many are left. */
function fit(parts: string[], glue: string, room: number) {
  let out = "";
  for (let i = 0; i < parts.length; i += 1) {
    const next = out ? out + glue + parts[i] : parts[i];
    const rest = parts.length - i - 1;
    if (next.length + (rest ? 20 : 0) > room) {
      const left = parts.length - i;
      return out ? `${out}${glue}+${left} more` : "";
    }
    out = next;
  }
  return out;
}

/** `images` maps a streamer id to the attachment name for its screenshot. */
export function renderBoard(
  settings: BoardSettings,
  plan: BoardPlan,
  images: Record<string, string>,
): Component[] {
  const count = plan.featured.length + plan.more.length;
  const inner: Component[] = [];
  let room = textLimit;
  const say = (content: string) => {
    if (!content) return;
    room -= content.length;
    inner.push({ type: type.text, content });
  };
  const line = () => inner.push({ type: type.separator, divider: true, spacing: 1 });

  // While someone is live, their name is the headline and the board title steps back.
  const title = escape(settings.title);
  say(count ? `-# ${title} · ${count} live now` : `### ${title}\nNobody’s live right now`);

  for (const [index, item] of plan.featured.entries()) {
    if (index) line();
    const rows = [`## ${escape(item.streamer.name)}`];
    if (item.title) rows.push(`**${escape(clip(item.title, 140))}**`);
    if (detail(item)) rows.push(`-# ${detail(item)}`);
    say(rows.join("\n"));
    const image = images[item.streamer.id];
    if (image) {
      inner.push({
        type: type.gallery,
        items: [
          {
            media: { url: `attachment://${image}` },
            description: clip(`${item.streamer.name} live`, 100),
          },
        ],
      });
    }
    inner.push({
      type: type.row,
      components: item.live.map((on) => ({
        type: type.button,
        style: 5,
        label: `Watch on ${label[on.platform]}`,
        url: channelUrl(on.platform, login(item.streamer, on.platform)),
      })),
    });
  }

  if (plan.more.length) {
    line();
    say(
      fit(
        plan.more.map((item) => {
          const game = item.game ? ` · ${escape(clip(item.game, 40))}` : "";
          return `**${escape(item.streamer.name)}**${game} · ${links(item)}`;
        }),
        "\n",
        Math.floor(room * 0.7),
      ),
    );
  }

  // With nobody live, the full list shows even when the offline list is off.
  if (plan.offline.length && (settings.showOffline || !count)) {
    line();
    // Plain names next to a live stream, so its buttons are the only thing to click.
    const prefix = count ? "-# Offline: " : "";
    const names = plan.offline.map(count ? (item) => escape(item.name) : homeLink);
    say(prefix + fit(names, count ? ", " : " · ", room - prefix.length));
  }

  return [
    { type: type.container, accent_color: parseInt(settings.accent.slice(1), 16), components: inner },
  ];
}

export function countComponents(components: Component[]): number {
  return components.reduce((sum, item) => sum + 1 + countComponents(item.components ?? []), 0);
}

export function textLength(components: Component[]): number {
  return components.reduce(
    (sum, item) => sum + (item.content?.length ?? 0) + textLength(item.components ?? []),
    0,
  );
}

/**
 * The line phones show as the notification. It has no escapes or bold, which could show up there as
 * stray symbols. The role comes last so the name is read first.
 */
export function liveText(roleId: string, item: LiveStreamer) {
  const where = item.live.map((on) => label[on.platform]).join(" and ");
  const what = [clip(item.title, 140), clip(item.game, 60)].filter(Boolean).join(" · ");
  const line = `${item.streamer.name} is live on ${where}${what ? `: ${what}` : ""}`
    .replace(/\s+/g, " ")
    // A stream title can't hide a link behind other words.
    .replaceAll("](", "] (");
  return roleId ? `${line} <@&${roleId}>` : line;
}
