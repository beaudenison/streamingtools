"use client";

import {
  channelUrl,
  liveKey,
  planBoard,
  type BoardReport,
  type BoardSettings,
  type LiveMap,
  type LiveStreamer,
  type Platform,
} from "@/lib/featured/board";

const label: Record<Platform, string> = { twitch: "Twitch", kick: "Kick" };

function ago(at: number) {
  const minutes = Math.max(1, Math.round((Date.now() - at) / 60_000));
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function toLive(settings: BoardSettings, report: BoardReport | null) {
  const live: LiveMap = {};
  for (const item of report?.live ?? []) {
    const streamer = settings.streamers.find((row) => row.id === item.id);
    if (!streamer) continue;
    for (const platform of item.platforms) {
      const login = streamer[platform];
      if (login) live[liveKey(platform, login)] = { ...item, platform };
    }
  }
  return live;
}

function Links({ item }: { item: LiveStreamer }) {
  return item.live.map((on) => (
    <a
      key={on.platform}
      className="fs-watch"
      href={channelUrl(on.platform, item.streamer[on.platform])}
      target="_blank"
      rel="noopener noreferrer"
    >
      Watch on {label[on.platform]}
    </a>
  ));
}

export default function BoardPreview({
  settings,
  report,
}: {
  settings: BoardSettings;
  report: BoardReport | null;
}) {
  const plan = planBoard(settings.streamers, toLive(settings, report));
  const count = plan.featured.length + plan.more.length;
  const names = plan.offline.map((item) => item.name);

  return (
    <div className="fs-preview" style={{ borderLeftColor: settings.accent }}>
      {count ? (
        <p className="fs-dim">
          {settings.title || "Streamer Notis"} · {count} live now
        </p>
      ) : (
        <>
          <p className="fs-title">{settings.title || "Streamer Notis"}</p>
          <p>Nobody’s live right now</p>
        </>
      )}
      {plan.featured.map((item) => (
        <div className="fs-live" key={item.streamer.id}>
          <p className="fs-name">{item.streamer.name}</p>
          {item.title ? <p className="fs-stream">{item.title}</p> : null}
          <p className="fs-dim">
            {[item.game, item.startedAt ? `live for ${ago(item.startedAt)}` : ""]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {item.thumbnail ? (
            <img src={item.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" />
          ) : null}
          <div className="fs-watches">
            <Links item={item} />
          </div>
        </div>
      ))}
      {plan.more.length ? (
        <div className="fs-live">
          {plan.more.map((item) => (
            <p key={item.streamer.id}>
              <b>{item.streamer.name}</b>
              {item.game ? ` · ${item.game}` : ""}
            </p>
          ))}
        </div>
      ) : null}
      {names.length && (settings.showOffline || !count) ? (
        <p className="fs-live fs-dim">{count ? `Offline: ${names.join(", ")}` : names.join(" · ")}</p>
      ) : null}
    </div>
  );
}
