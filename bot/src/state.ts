import { readFile, rename, writeFile } from "node:fs/promises";
import type { BoardSettings } from "../../lib/featured/board.ts";
import type { Online, Tracked } from "./tracker.ts";

export type SiteConfig = {
  askedAt: number;
  boards: Array<{ guildId: string; settings: BoardSettings }>;
};

export type BoardState = {
  channelId: string;
  messageId: string;
  /** Where the go-live messages in `online` were sent. */
  pingChannelId: string;
  online: Online;
};

export type State = {
  /** The last config from the site, so a restart works while the site is down. */
  config: SiteConfig | null;
  tracked: Tracked;
  boards: Record<string, BoardState>;
};

export async function loadState(path: string): Promise<State> {
  try {
    const data = JSON.parse(await readFile(path, "utf8")) as Partial<State>;
    return { config: data.config ?? null, tracked: data.tracked ?? {}, boards: data.boards ?? {} };
  } catch {
    return { config: null, tracked: {}, boards: {} };
  }
}

let last = "";

/** Writes only on a change, and through a rename, so a power cut can't leave half a file. */
export async function saveState(path: string, state: State) {
  const text = JSON.stringify(state);
  if (text === last) return;
  await writeFile(`${path}.tmp`, text, { mode: 0o600 });
  await rename(`${path}.tmp`, path);
  last = text;
}
