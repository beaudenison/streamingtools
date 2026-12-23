"use client";

import type { Viewer } from "@/lib/auth/session";

export default function AccountPanel({
  viewer,
  error,
}: {
  viewer: Viewer | null;
  error: string;
}) {
  if (!viewer) {
    return (
      <div className="account-block">
        {error ? (
        <p className="notice" role="alert">
          {error}
        </p>
      ) : null}
        <p>Sign in with the same account you used before to see or delete what’s saved.</p>
        <div className="actions">
          <a className="btn" href="/api/auth/twitch?return=/account">
            Sign in with Twitch
          </a>
          <a className="btn" href="/api/auth/kick?return=/account">
            Sign in with Kick
          </a>
        </div>
      </div>
    );
  }

  const connected = [viewer.twitch, viewer.kick].filter(Boolean).length;

  return (
    <div className="account-block">
      {error ? (
        <p className="notice" role="alert">
          {error}
        </p>
      ) : null}
      <Channel
        name="Twitch"
        platform="twitch"
        link={viewer.twitch}
        last={connected === 1 && Boolean(viewer.twitch)}
      />
      <Channel
        name="Kick"
        platform="kick"
        link={viewer.kick}
        last={connected === 1 && Boolean(viewer.kick)}
      />
      <div className="actions">
        <form action="/api/auth/sign-out" method="post">
          <button className="btn btn-quiet" type="submit">
            Sign out
          </button>
        </form>
        <form
          action="/api/account/delete"
          method="post"
          onSubmit={(event) => {
            if (!confirm("Delete your sign-in, saved chat look, and alert link? Overlays in your OBS will stop working.")) {
              event.preventDefault();
            }
          }}
        >
          <button className="btn btn-quiet" type="submit">
            Delete everything
          </button>
        </form>
      </div>
    </div>
  );
}

function Channel({
  name,
  platform,
  link,
  last,
}: {
  name: string;
  platform: "twitch" | "kick";
  link: Viewer["twitch"];
  last: boolean;
}) {
  return (
    <section className="card">
      <h2>{name}</h2>
      {link ? (
        <>
          <p>{link.displayName}</p>
          {link.needsReauth ? <p className="hint">Connect again to keep alerts coming.</p> : null}
          {link.lastError ? <p className="hint">{link.lastError}</p> : null}
          <form
            action="/api/account/disconnect"
            method="post"
            onSubmit={(event) => {
              if (!last) return;
              if (
                !confirm(
                  "This is your last channel. Disconnecting deletes your saved chat look and alert link.",
                )
              ) {
                event.preventDefault();
              }
            }}
          >
            <input type="hidden" name="platform" value={platform} />
            <button className="btn btn-quiet" type="submit">
              Disconnect
            </button>
          </form>
        </>
      ) : (
        <a className="btn" href={`/api/auth/${platform}?return=/account`}>
          Connect {name}
        </a>
      )}
    </section>
  );
}
