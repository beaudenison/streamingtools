"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BoardPreview from "@/components/featured/BoardPreview";
import StreamerList from "@/components/featured/StreamerList";
import type { BoardReport, BoardSettings } from "@/lib/featured/board";

type Server = { id: string; name: string; installed: boolean; invite: string };
type Account = {
  signedIn: boolean;
  id: string;
  name: string;
  allowed: boolean;
  servers: Server[];
  error?: string;
};
type Named = { id: string; name: string };
type Board = {
  settings: BoardSettings;
  revision: number;
  installed: boolean;
  channels: Named[];
  roles: Named[];
  report: BoardReport | null;
  bot: { online: boolean; seenAt: number | null };
};

const refreshMs = 15_000;

function SignOut() {
  return (
    <form action="/api/featured/sign-out" method="post">
      <button className="btn btn-ghost" type="submit">
        Sign out
      </button>
    </form>
  );
}

export default function FeaturedDashboard({ error }: { error: string }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [guildId, setGuildId] = useState("");
  const [board, setBoard] = useState<Board | null>(null);
  const [settings, setSettings] = useState<BoardSettings | null>(null);
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);
  const current = useRef("");

  const dirty = Boolean(
    board && settings && JSON.stringify(settings) !== JSON.stringify(board.settings),
  );

  const loadServers = useCallback(async () => {
    const res = await fetch("/api/featured/servers").catch(() => null);
    const data = (await res?.json().catch(() => null)) as Account | null;
    if (!res?.ok || !data) return setProblem(data?.error || "Couldn’t load your servers. Reload the page.");
    setProblem("");
    setAccount(data);
    setGuildId((was) => was || data.servers?.find((item) => item.installed)?.id || "");
  }, []);

  useEffect(() => {
    void loadServers();
  }, [loadServers]);

  // `reset` replaces what is in the form. Background refreshes only update the live parts.
  const loadBoard = useCallback(async (id: string, reset: boolean) => {
    const res = await fetch(`/api/featured/board?guild=${id}`).catch(() => null);
    const data = (await res?.json().catch(() => null)) as (Board & { error?: string }) | null;
    if (current.current !== id) return;
    if (!res?.ok || !data) {
      if (reset) setProblem(data?.error || "Couldn’t load the board. Reload the page.");
      return;
    }
    setProblem("");
    if (reset) {
      setBoard(data);
      setSettings(data.settings);
    } else {
      setBoard((was) => (was ? { ...data, settings: was.settings, revision: was.revision } : data));
    }
  }, []);

  useEffect(() => {
    current.current = guildId;
    setBoard(null);
    setSettings(null);
    setNote("");
    if (!guildId) return;
    void loadBoard(guildId, true);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadBoard(guildId, false);
    }, refreshMs);
    return () => window.clearInterval(timer);
  }, [guildId, loadBoard]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(next: Partial<BoardSettings>) {
    setNote("");
    setSettings((was) => (was ? { ...was, ...next } : was));
  }

  async function save() {
    if (!board || !settings) return;
    const id = guildId;
    setSaving(true);
    const res = await fetch(`/api/featured/board?guild=${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings, revision: board.revision }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as
      | { settings: BoardSettings; revision: number; error?: string }
      | null;
    setSaving(false);
    if (current.current !== id) return;
    if (!res?.ok || !data) return setNote(data?.error || "Couldn’t save. Try again.");
    setBoard((was) => (was ? { ...was, settings: data.settings, revision: data.revision } : was));
    setSettings(data.settings);
    setNote("Saved. Discord updates within a minute.");
  }

  if (!account) {
    return (
      <div className="account-block fs-block">
        <p className="hint">{problem || "Loading…"}</p>
        {problem ? <SignOut /> : null}
      </div>
    );
  }

  if (!account.signedIn) {
    return (
      <div className="account-block fs-block">
        {error ? <p className="hint">{error}</p> : null}
        <div className="actions">
          <a className="btn" href="/api/featured/auth">
            Sign in with Discord
          </a>
        </div>
        <p className="hint">
          This reads your Discord name and the list of servers you are in. It can’t read messages.
        </p>
      </div>
    );
  }

  if (!account.allowed) {
    return (
      <div className="account-block fs-block">
        <p className="lede">This is a private beta, and this Discord account is not on the list yet.</p>
        <p className="hint">
          Your Discord id is <code>{account.id}</code>.
        </p>
        <SignOut />
      </div>
    );
  }

  const server = account.servers.find((item) => item.id === guildId);
  const channel = board?.channels.find((item) => item.id === settings?.channelId);

  return (
    <div className="chat-builder">
      <div className="chat-controls">
        <label>
          Server
          <select
            value={guildId}
            onChange={(event) => {
              if (dirty && !window.confirm("Leave without saving your changes?")) return;
              setGuildId(event.target.value);
            }}
          >
            <option value="">Pick a server</option>
            {account.servers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.installed ? "" : " (bot not added)"}
              </option>
            ))}
          </select>
        </label>
        <div className="fs-account">
          <span className="hint">{account.name}</span>
          <SignOut />
        </div>
      </div>
      {!account.servers.length ? (
        <p className="hint">You don’t have Manage Server in any Discord server.</p>
      ) : null}
      {problem ? <p className="hint">{problem}</p> : null}

      {server && board && !board.installed ? (
        <div className="account-block">
          <p className="lede">The bot isn’t in {server.name} yet.</p>
          <div className="actions">
            <a className="btn" href={server.invite} target="_blank" rel="noopener noreferrer">
              Add the bot
            </a>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                void loadServers();
                void loadBoard(guildId, true);
              }}
            >
              I added it
            </button>
          </div>
          <p className="hint">It can take up to a minute to show up here after you add it.</p>
        </div>
      ) : null}

      {server && board?.installed && settings ? (
        <>
          <p className="fs-status" role="status">
            <i className={board.bot.online ? "is-on" : ""} />
            {board.bot.online
              ? "Bot online"
              : board.bot.seenAt
                ? `Checking the bot. Last heard from ${new Date(board.bot.seenAt).toLocaleString()}`
                : "Waiting for the bot"}
            {channel ? ` · Board in #${channel.name}` : " · Pick a channel to turn the board on"}
          </p>
          {board.report?.error ? <p className="fs-error">{board.report.error}</p> : null}

          <section className="fs-section">
            <h3>Streamers</h3>
            <StreamerList
              key={guildId}
              streamers={settings.streamers}
              onChange={(streamers) => change({ streamers })}
            />
          </section>

          <section className="fs-section">
            <h3>Board</h3>
            <div className="chat-controls">
              <label>
                Channel
                <select
                  value={settings.channelId}
                  onChange={(event) => change({ channelId: event.target.value })}
                >
                  <option value="">Off</option>
                  {settings.channelId && !channel ? (
                    <option value={settings.channelId}>Channel the bot can’t use</option>
                  ) : null}
                  {board.channels.map((item) => (
                    <option key={item.id} value={item.id}>
                      #{item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Ping when someone goes live
                <select
                  value={settings.pingRoleId}
                  onChange={(event) => change({ pingRoleId: event.target.value })}
                >
                  <option value="">No ping</option>
                  {settings.pingRoleId &&
                  !board.roles.some((item) => item.id === settings.pingRoleId) ? (
                    <option value={settings.pingRoleId}>Deleted role</option>
                  ) : null}
                  {board.roles.map((item) => (
                    <option key={item.id} value={item.id}>
                      @{item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Title
                <input
                  value={settings.title}
                  maxLength={60}
                  onChange={(event) => change({ title: event.target.value })}
                />
              </label>
              <label>
                Accent
                <input
                  type="color"
                  value={settings.accent}
                  onChange={(event) => change({ accent: event.target.value })}
                />
              </label>
              <label className="chat-toggle">
                <input
                  type="checkbox"
                  checked={settings.showOffline}
                  onChange={(event) => change({ showOffline: event.target.checked })}
                />
                List who is offline
              </label>
            </div>
            <p className="hint">
              A channel shows up here when the bot can see it, post, and attach files. A ping only
              notifies people if the role allows anyone to mention it.
            </p>
          </section>

          <section className="fs-section">
            <h3>Preview</h3>
            <BoardPreview settings={settings} report={board.report} />
          </section>

          <div className="fs-save">
            <button className="btn" type="button" disabled={!dirty || saving} onClick={save}>
              {saving ? "Saving…" : "Save"}
            </button>
            {dirty ? (
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setNote("");
                  void loadBoard(guildId, true);
                }}
              >
                Discard
              </button>
            ) : null}
            <span className="hint" role="status">
              {note || (dirty ? "You have unsaved changes." : "")}
            </span>
          </div>
        </>
      ) : null}
    </div>
  );
}
