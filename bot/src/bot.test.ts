import assert from "node:assert/strict";
import test from "node:test";
import {
  cleanLogin,
  defaultBoard,
  liveKey,
  planBoard,
  sanitizeBoard,
  type LiveInfo,
  type LiveMap,
  type Streamer,
} from "../../lib/featured/board.ts";
import { readKick, readTwitch } from "./platforms.ts";
import { countComponents, escape, liveText, renderBoard, textLength } from "./render.ts";
import { liveChanges, liveMap, track } from "./tracker.ts";

const now = Date.parse("2026-12-22T18:00:00Z");

function streamer(id: string, extra: Partial<Streamer> = {}): Streamer {
  return { id, name: id, twitch: id, kick: "", pinned: false, ...extra };
}

function live(platform: "twitch" | "kick", minutesAgo: number, extra: Partial<LiveInfo> = {}): LiveInfo {
  return { platform, title: "", game: "", thumbnail: "", startedAt: now - minutesAgo * 60_000, ...extra };
}

test("channel names accept links and reject junk", () => {
  assert.equal(cleanLogin("twitch", "https://www.twitch.tv/Beau_Denison?x=1"), "beau_denison");
  assert.equal(cleanLogin("kick", "kick.com/beaudenison/"), "beaudenison");
  assert.equal(cleanLogin("twitch", "@Name"), "name");
  assert.equal(cleanLogin("twitch", "not a name"), "");
  assert.equal(cleanLogin("twitch", "has-dash"), "");
});

test("settings drop bad rows and bad values", () => {
  const board = sanitizeBoard({
    channelId: "nope",
    accent: "red",
    title: "  ",
    streamers: [{ id: "a", twitch: "one" }, { id: "a", twitch: "two" }, { id: "b" }, null, 4],
  });
  assert.equal(board.channelId, "");
  assert.equal(board.accent, defaultBoard.accent);
  assert.equal(board.title, defaultBoard.title);
  assert.deepEqual(board.streamers.map((item) => item.name), ["one"]);
  assert.deepEqual(sanitizeBoard(null), defaultBoard);
});

test("both platforms merge into one entry, with gaps filled", () => {
  const both = streamer("beau", { twitch: "beau_denison", kick: "beaudenison" });
  const plan = planBoard([both], {
    [liveKey("twitch", "beau_denison")]: live("twitch", 10, { title: "T" }),
    [liveKey("kick", "beaudenison")]: live("kick", 12, { title: "K", thumbnail: "https://k" }),
  });
  assert.equal(plan.featured.length, 1);
  assert.deepEqual(plan.featured[0].live.map((item) => item.platform), ["twitch", "kick"]);
  assert.equal(plan.featured[0].title, "T");
  assert.equal(plan.featured[0].thumbnail, "https://k");
  assert.equal(plan.featured[0].startedAt, now - 12 * 60_000);
});

test("pinned come first, then the most recent, five large", () => {
  const list = ["a", "b", "c", "d", "e", "f", "g"].map((id) => streamer(id, { pinned: id === "a" }));
  const map: LiveMap = {};
  list.slice(0, 6).forEach((item, i) => (map[liveKey("twitch", item.id)] = live("twitch", 100 - i)));
  const plan = planBoard(list, map);
  assert.deepEqual(plan.featured.map((item) => item.streamer.id), ["a", "f", "e", "d", "c"]);
  assert.deepEqual(plan.more.map((item) => item.streamer.id), ["b"]);
  assert.deepEqual(plan.offline.map((item) => item.id), ["g"]);
});

test("offline needs three checks in a row", () => {
  const on = { [liveKey("twitch", "a")]: live("twitch", 1) };
  let state = track({}, "twitch", ["a"], on);
  state = track(state, "twitch", ["a"], {});
  state = track(state, "twitch", ["a"], {});
  assert.equal(Object.keys(liveMap(state)).length, 1);
  assert.equal(Object.keys(track(state, "twitch", ["a"], {})).length, 0);
  state = track(state, "twitch", ["a"], on);
  assert.equal(state[liveKey("twitch", "a")].misses, 0);
  assert.equal(Object.keys(track(state, "kick", ["x"], {})).length, 1);
  assert.equal(Object.keys(track(state, "twitch", [], {})).length, 0);
});

test("one message per new stream, none for an old one", () => {
  const settings = { ...defaultBoard, pingRoleId: "123456789012345678", streamers: [streamer("a"), streamer("b")] };
  const map = { [liveKey("twitch", "a")]: live("twitch", 2), [liveKey("twitch", "b")]: live("twitch", 90) };
  const first = liveChanges(settings, map, {}, now);
  assert.deepEqual(first.fresh.map((item) => item.streamer.id), ["a"]);
  assert.equal(first.started.length, 2);
  assert.equal(liveChanges(settings, map, { a: "1", b: "" }, now).started.length, 0);
  assert.deepEqual(liveChanges(settings, {}, { a: "1" }, now).ended, ["a"]);
});

test("the biggest possible board stays inside Discord's limits", () => {
  const long = "W*".repeat(200);
  const list = Array.from({ length: 50 }, (_, i) =>
    streamer(`s${i}`, { name: "N_".repeat(20), twitch: "t".repeat(23) + String(i).padStart(2, "0"), kick: "k".repeat(28) + String(i).padStart(2, "0") }),
  );
  for (const online of [0, 1, 5, 6, 20, 50]) {
    const map: LiveMap = {};
    for (const item of list.slice(0, online)) {
      map[liveKey("twitch", item.twitch)] = live("twitch", 5, { title: long, game: long });
      map[liveKey("kick", item.kick)] = live("kick", 5);
    }
    const plan = planBoard(list, map);
    const names = Object.fromEntries(plan.featured.map((item) => [item.streamer.id, "x.jpg"]));
    const message = renderBoard({ ...defaultBoard, streamers: list }, plan, names);
    assert.ok(countComponents(message) <= 40, `${online}: ${countComponents(message)} components`);
    assert.ok(textLength(message) <= 4000, `${online}: ${textLength(message)} characters`);
    const empty = message[0].components?.filter((item) => item.type === 10 && !item.content);
    assert.equal(empty?.length, 0);
  }
});

test("a stream title can't add formatting, links or mentions", () => {
  assert.equal(escape("[free](https://x.y) @everyone **hi**"), "\\[free\\]\\(https\\://x.y\\) \\@everyone \\*\\*hi\\*\\*");
  const plan = planBoard([streamer("a")], { [liveKey("twitch", "a")]: live("twitch", 1) });
  assert.equal(liveText("", plan.featured[0]), "a is live on Twitch");
  const [item] = planBoard([streamer("spokane_tribe", { kick: "s" })], {
    [liveKey("twitch", "spokane_tribe")]: live("twitch", 1, { title: "War  what is\n[it](https://x.y)", game: "Diablo IV" }),
    [liveKey("kick", "s")]: live("kick", 1),
  }).featured;
  assert.equal(
    liveText("123", item),
    "spokane_tribe is live on Twitch and Kick: War what is [it] (https://x.y) · Diablo IV <@&123>",
  );
});

test("platform answers map to the same shape", () => {
  const [[twitchKey, twitch]] = readTwitch({
    data: [{ type: "live", user_login: "A", title: "T", game_name: "G", thumbnail_url: "https://x/{width}x{height}.jpg", started_at: "2026-12-22T17:00:00Z" }],
  });
  assert.equal(twitchKey, "twitch:a");
  assert.equal(twitch.thumbnail, "https://x/1280x720.jpg");
  const kick = readKick({
    data: [
      { slug: "b", stream_title: "K", category: { name: "C" }, stream: { is_live: true, start_time: "0001-01-01T00:00:00Z", thumbnail: "https://k" } },
      { slug: "c", stream: { is_live: false } },
    ],
  });
  assert.equal(kick.length, 1);
  assert.equal(kick[0][1].startedAt, 0);
});

test("the live streamer is the headline, with no emoji", () => {
  const list = [streamer("Nova"), streamer("Rook")];
  const settings = { ...defaultBoard, title: "Our streamers", streamers: list };
  const texts = (map: LiveMap) =>
    renderBoard(settings, planBoard(list, map), {})[0].components!.flatMap((item) => item.content ?? []);
  const on = texts({ [liveKey("twitch", "Nova")]: live("twitch", 5, { title: "Ranked", game: "Chess" }) });
  assert.deepEqual(on, [
    "-# Our streamers · 1 live now",
    `## Nova\n**Ranked**\n-# Chess · started <t:${(now - 5 * 60_000) / 1000}:R>`,
    "-# Offline: Rook",
  ]);
  const off = texts({});
  assert.equal(off[0], "### Our streamers\nNobody’s live right now");
  assert.match(off[1], /^\[Nova\]\(.+\) · \[Rook\]\(.+\)$/);
  assert.doesNotMatch([...on, ...off].join(), /\p{Extended_Pictographic}/u);
});
