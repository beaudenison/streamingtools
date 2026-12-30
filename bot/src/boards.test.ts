import assert from "node:assert/strict";
import test, { mock } from "node:test";
import { Client, MessagePayload } from "discord.js";
import { defaultBoard, liveKey, type LiveMap } from "../../lib/featured/board.ts";
import { createBoards } from "./boards.ts";
import type { State } from "./state.ts";

const role = "123456789012345678";
const jpg = Buffer.from([0xff, 0xd8, 0xff]);

function fake() {
  const log: Array<{ what: string; id: string; options?: any }> = [];
  const messages = new Map<string, any>();
  let count = 0;
  let fail = 0;
  const channel = (id: string) => ({
    isSendable: () => true,
    isDMBased: () => false,
    async send(options: any) {
      if (fail) throw Object.assign(new Error("no"), { code: fail });
      const message = { id: `${id}-${(count += 1)}`, options };
      messages.set(message.id, message);
      log.push({ what: "send", id: message.id, options });
      return message;
    },
    messages: {
      async edit(messageId: string, options: any) {
        if (!messages.has(messageId)) throw Object.assign(new Error("gone"), { code: 10008 });
        log.push({ what: "edit", id: messageId, options });
      },
      async delete(messageId: string) {
        messages.delete(messageId);
        log.push({ what: "delete", id: messageId });
      },
      fetch: async () => ({ find: () => undefined }),
    },
  });
  const client = { user: { id: "me" }, channels: { fetch: async (id: string) => channel(id) } };
  const state: State = { config: null, tracked: {}, boards: {} };
  return {
    log,
    messages,
    state,
    setFail: (code: number) => (fail = code),
    boards: createBoards(client as unknown as Client, state),
  };
}

test("one message is posted, then edited, moved and restored", async () => {
  mock.method(globalThis, "fetch", async () =>
    new Response(jpg, { headers: { "content-type": "image/jpeg" } }),
  );
  const { boards, log, messages, state, setFail } = fake();
  const settings = {
    ...defaultBoard,
    channelId: "c1",
    pingRoleId: role,
    streamers: [{ id: "a", name: "A", twitch: "a", kick: "a", pinned: false }],
  };
  const on: LiveMap = {
    [liveKey("twitch", "a")]: {
      platform: "twitch", title: "T", game: "G", thumbnail: "https://static-cdn.jtvnw.net/x.jpg", startedAt: Date.now() - 60_000,
    },
  };

  const first = await boards.sync("g", settings, {});
  assert.equal(first?.live.length, 0);
  assert.deepEqual(log.map((item) => item.what), ["send"]);

  assert.equal(await boards.sync("g", settings, {}), null);
  assert.equal(log.length, 1, "nothing changed, nothing sent");

  const live = await boards.sync("g", settings, on);
  assert.equal(live?.live[0].id, "a");
  assert.deepEqual(log.map((item) => item.what), ["send", "send", "send", "delete"]);
  assert.equal(log[1].options.content, `A is live on Twitch: T · G <@&${role}>`);
  assert.deepEqual(log[1].options.allowedMentions, { roles: [role] });
  assert.equal(log[2].options.files.length, 1);
  assert.equal(log[3].id, log[0].id, "the old board goes away");
  assert.equal(state.boards.g.messageId, log[2].id);

  await boards.sync("g", settings, on);
  assert.equal(log.length, 4, "one new board and one line only");

  await boards.sync("g", settings, {});
  assert.ok(!messages.has(log[1].id), "the line goes away with the stream");
  assert.equal(messages.size, 1);

  messages.clear();
  boards.lost(state.boards.g.messageId);
  await boards.sync("g", settings, {});
  assert.equal(messages.size, 1, "a deleted board comes back");

  await boards.sync("g", { ...settings, channelId: "c2" }, {});
  assert.deepEqual([...messages.keys()].map((id) => id.slice(0, 2)), ["c2"], "moved, not copied");

  setFail(50013);
  const failed = await boards.sync("g", { ...settings, channelId: "c3" }, {});
  assert.match(failed?.error ?? "", /can’t post/);
  setFail(0);
  const fixed = await boards.sync("g", { ...settings, channelId: "c3" }, {});
  assert.equal(fixed?.error, "");

  await boards.sync("g", { ...settings, channelId: "" }, {});
  assert.equal(messages.size, 0, "off removes the board");

  // discord.js has to accept the raw components and keep them as they are.
  const client = new Client({ intents: [] });
  const target = { client, constructor: {} } as any;
  const payload = MessagePayload.create(target, log[2].options).resolveBody() as any;
  const inner = payload.body.components[0].components;
  assert.equal(payload.body.flags, 32768 + 4096, "a board, sent silently");
  assert.deepEqual(inner.map((item: any) => item.type), [10, 10, 12, 1]);
  assert.match(inner[2].items[0].media.url, /^attachment:\/\/live-a-\d+\.jpg$/);
  assert.equal(inner[3].components[0].url, "https://www.twitch.tv/a");
  await client.destroy();
  mock.restoreAll();
});

test("only a stream that just started moves the board to the bottom", async () => {
  const { boards, log, messages, state, setFail } = fake();
  const settings = {
    ...defaultBoard,
    channelId: "c1",
    streamers: ["a", "b"].map((id) => ({ id, name: id, twitch: id, kick: "", pinned: false })),
  };
  const info = (minutes: number, title = "T") => ({
    platform: "twitch" as const, title, game: "G", thumbnail: "", startedAt: Date.now() - minutes * 60_000,
  });
  const a = liveKey("twitch", "a");
  const b = liveKey("twitch", "b");
  const whats = () => log.splice(0).map((item) => item.what);

  await boards.sync("g", settings, {});
  whats();

  await boards.sync("g", settings, { [a]: info(120) });
  assert.deepEqual(whats(), ["edit"], "already running, so it stays put");

  await boards.sync("g", settings, { [a]: info(120, "New title") });
  assert.deepEqual(whats(), ["edit"], "a new title is an edit");

  const before = state.boards.g.messageId;
  setFail(50013);
  await boards.sync("g", settings, { [a]: info(120), [b]: info(1) });
  assert.deepEqual(whats(), []);
  assert.ok(messages.has(before), "the old board stays when the new one fails");
  assert.equal(state.boards.g.messageId, before);

  setFail(0);
  await boards.sync("g", settings, { [a]: info(120), [b]: info(1) });
  assert.deepEqual(whats(), ["send", "delete"], "a move that failed is tried again");
  assert.equal(messages.size, 1);

  await boards.sync("g", settings, { [a]: info(120) });
  whats();
  await boards.sync("g", settings, { [a]: info(120), [b]: info(1) });
  assert.equal(log[0].options.content, "b is live on Twitch: T · G", "works without a role");
  assert.deepEqual(log[0].options.allowedMentions, { parse: [] });
  assert.deepEqual(whats(), ["send", "send", "delete"]);

  await boards.sync("g", settings, { [a]: info(120) });
  assert.deepEqual(whats().sort(), ["delete", "edit"], "going offline removes the line and edits the board");
});
