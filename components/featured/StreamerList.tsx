"use client";

import { useState, type FormEvent } from "react";
import { cleanLogin, maxStreamers, type Platform, type Streamer } from "@/lib/featured/board";

type Found = { channel: { login: string; name: string } | null; error?: string };

async function look(platform: Platform, login: string) {
  const res = await fetch(`/api/featured/lookup?platform=${platform}&login=${encodeURIComponent(login)}`);
  const body = (await res.json().catch(() => ({ error: "Lookup failed." }))) as Found;
  if (!res.ok) throw new Error(body.error || "Lookup failed.");
  return body.channel;
}

export default function StreamerList({
  streamers,
  onChange,
}: {
  streamers: Streamer[];
  onChange: (next: Streamer[]) => void;
}) {
  const [editing, setEditing] = useState("");
  const [name, setName] = useState("");
  const [twitch, setTwitch] = useState("");
  const [kick, setKick] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragged, setDragged] = useState("");

  function clear() {
    setEditing("");
    setName("");
    setTwitch("");
    setKick("");
    setNote("");
  }

  function edit(item: Streamer) {
    setEditing(item.id);
    setName(item.name);
    setTwitch(item.twitch);
    setKick(item.kick);
    setNote("");
  }

  function move(id: string, to: number) {
    const from = streamers.findIndex((item) => item.id === id);
    if (from < 0 || to < 0 || to >= streamers.length || from === to) return;
    const next = [...streamers];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!twitch.trim() && !kick.trim()) return setNote("Enter a Twitch name, a Kick name, or both.");
    if (twitch.trim() && !cleanLogin("twitch", twitch)) return setNote("That is not a Twitch name.");
    if (kick.trim() && !cleanLogin("kick", kick)) return setNote("That is not a Kick name.");
    setBusy(true);
    setNote("");
    try {
      const [onTwitch, onKick] = await Promise.all([
        twitch.trim() ? look("twitch", twitch) : null,
        kick.trim() ? look("kick", kick) : null,
      ]);
      if (twitch.trim() && !onTwitch) return setNote("No Twitch channel has that name.");
      if (kick.trim() && !onKick) return setNote("No Kick channel has that name.");
      const same = streamers.find(
        (item) =>
          item.id !== editing &&
          ((onTwitch && item.twitch === onTwitch.login) || (onKick && item.kick === onKick.login)),
      );
      if (same) return setNote(`${same.name} already has that channel. Edit that one instead.`);
      const old = streamers.find((item) => item.id === editing);
      const next: Streamer = {
        id: old?.id ?? crypto.randomUUID(),
        name: name.trim().slice(0, 40) || onTwitch?.name || onKick?.name || "",
        twitch: onTwitch?.login ?? "",
        kick: onKick?.login ?? "",
        pinned: old?.pinned ?? false,
      };
      onChange(old ? streamers.map((item) => (item.id === old.id ? next : item)) : [...streamers, next]);
      clear();
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Lookup failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fs-streamers">
      {streamers.length ? (
        <ul className="fs-list">
          {streamers.map((item, index) => (
            <li
              key={item.id}
              draggable
              className={dragged === item.id ? "is-dragged" : ""}
              onDragStart={() => setDragged(item.id)}
              onDragEnd={() => setDragged("")}
              onDragOver={(event) => {
                event.preventDefault();
                if (dragged) move(dragged, index);
              }}
            >
              <div className="fs-who">
                <b>{item.name}</b>
                <span>
                  {[item.twitch && `Twitch ${item.twitch}`, item.kick && `Kick ${item.kick}`]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </div>
              <div className="fs-row-actions">
                <button
                  type="button"
                  className="chat-chip"
                  aria-label={`Move ${item.name} up`}
                  disabled={index === 0}
                  onClick={() => move(item.id, index - 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="chat-chip"
                  aria-label={`Move ${item.name} down`}
                  disabled={index === streamers.length - 1}
                  onClick={() => move(item.id, index + 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={`chat-chip ${item.pinned ? "is-on" : ""}`}
                  aria-pressed={item.pinned}
                  aria-label={`Pin ${item.name}`}
                  onClick={() =>
                    onChange(
                      streamers.map((row) => (row.id === item.id ? { ...row, pinned: !row.pinned } : row)),
                    )
                  }
                >
                  {item.pinned ? "Pinned" : "Pin"}
                </button>
                <button
                  type="button"
                  className="chat-chip"
                  aria-label={`Edit ${item.name}`}
                  onClick={() => edit(item)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="chat-chip"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => {
                    if (editing === item.id) clear();
                    onChange(streamers.filter((row) => row.id !== item.id));
                  }}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="hint">No streamers yet. Add the first one below.</p>
      )}
      {streamers.length < maxStreamers || editing ? (
        <form className="chat-controls fs-add" onSubmit={submit}>
          <label>
            Twitch
            <input value={twitch} onChange={(e) => setTwitch(e.target.value)} placeholder="Name or link" />
          </label>
          <label>
            Kick
            <input value={kick} onChange={(e) => setKick(e.target.value)} placeholder="Name or link" />
          </label>
          <label>
            Name on the board
            <input
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              placeholder="Optional"
            />
          </label>
          <div className="actions">
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "Checking…" : editing ? "Update streamer" : "Add streamer"}
            </button>
            {editing ? (
              <button className="btn btn-ghost" type="button" onClick={clear}>
                Cancel
              </button>
            ) : null}
            <span className="hint" role="status">
              {note}
            </span>
          </div>
        </form>
      ) : (
        <p className="hint">That is the limit of {maxStreamers} streamers.</p>
      )}
    </div>
  );
}
