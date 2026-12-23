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
      <button className="chip" type="submit">
        Sign out
      </button>
    </form>
  );
}

export default function FeaturedDashboard() {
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
    setNote("Saved. Discord updates within a minute or two.");
  }

  if (!account) {
    return (
      <div className="card">
        <p className="hint">{problem || "Loading…"}</p>
        {problem ? <SignOut /> : null}
      </div>
    );
  }

  if (!account.signedIn) {
    return (
      <div className="card">
        <div className="actions">
          <a className="btn" href="/api/featured/auth">
            Sign in with Discord
          </a>
        </div>
        <p className="hint">Your sign-in ended. Sign in again to edit your boards.</p>
      </div>
    );
  }

  if (!account.allowed) {
    return (
      <div className="card">
        <h2>This account can’t manage boards</h2>
        <p>
          Send your Discord ID to <a href="https://x.com/beaudenison">@beaudenison</a> to ask for access.
        </p>
        <p className="hint">
          Your Discord ID is <code>{account.id}</code>.
        </p>
        <SignOut />
      </div>
    );
  }

  const server = account.servers.find((item) => item.id === guildId);
  const channel = board?.channels.find((item) => item.id === settings?.channelId);

  return (
    <div className="dash">
      <div className="fields">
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
      {account.servers.length && !guildId ? (
        <p className="hint">Pick the server you want a board in.</p>
      ) : null}
      {!account.servers.length ? (
        <p className="hint">
          You need the Manage Server permission in a Discord server to add a board. Ask the owner to give it
          to you, or make your own server.
        </p>
      ) : null}
      {problem ? <p className="notice" role="alert">{problem}</p> : null}

      {server && board && !board.installed ? (
        <div className="card">
          <h2>Add the bot to {server.name}</h2>
          <p>Discord opens in a new tab. Approve it there, then come back here.</p>
          <div className="actions">
            <a className="btn" href={server.invite} target="_blank" rel="noopener noreferrer">
              Add the bot
            </a>
            <button
              className="btn btn-quiet"
              type="button"
              onClick={() => {
                void loadServers();
                void loadBoard(guildId, true);
              }}
            >
              I’ve added it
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

          <div className="dash-columns">
          <div className="dash-main">
          <section className="fs-section">
            <h2>Streamers</h2>
            <StreamerList
              key={guildId}
              streamers={settings.streamers}
              onChange={(streamers) => change({ streamers })}
            />
          </section>

          <section className="fs-section">
            <h2>Board</h2>
            <div className="fields">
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
                Stripe color
                <input
                  type="color"
                  value={settings.accent}
                  onChange={(event) => change({ accent: event.target.value })}
                />
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={settings.showOffline}
                  onChange={(event) => change({ showOffline: event.target.checked })}
                />
                List who’s offline
              </label>
            </div>
            <p className="hint">
              Can’t find a channel? Let the bot view it, send messages, and attach files there. A ping only
              notifies people if the role allows anyone to mention it.
            </p>
          </section>

          </div>
          <section className="fs-section dash-preview">
            <h2>Preview</h2>
            <BoardPreview settings={settings} report={board.report} />
          </section>
          </div>

          {dirty || saving || note ? (
          <div className="fs-save">
            <button className="btn" type="button" disabled={!dirty || saving} onClick={save}>
              {saving ? "Saving…" : "Save"}
            </button>
            {dirty ? (
              <button
                className="btn btn-quiet"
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
          ) : null}
        </>
      ) : null}
    </div>
  );
}
