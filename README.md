# Streaming Tools

**[streamingtools.xyz](https://www.streamingtools.xyz)** — free tools for people who stream.
Vertical clips from recordings, Twitch and Kick chat in one feed, and a Discord board that shows who's live.

## Tools

| Tool | What it does | Where |
|---|---|---|
| **Portrait Clip** | Windows app that turns a landscape OBS / Streamlabs recording into a vertical short — facecam on top, gameplay below. No account, no watermark, renders locally. | [Microsoft Store](https://apps.microsoft.com/detail/9NKKV0ZWGV09) · [`/portrait-clip`](https://www.streamingtools.xyz/portrait-clip) · source: [beaudenison/portrait-clip](https://github.com/beaudenison/portrait-clip) |
| **ChatGG** | Twitch and Kick chat in one feed, with moderation and an OBS overlay for chat and alerts. A separate site. | [chatgg.app](https://chatgg.app) |
| **Streamer Notis** | One Discord message that shows which of your featured streamers are live on Twitch and Kick. Managed on the site, posted by a bot that runs on a small Linux server. | `/streamer-notis` · bot: [`bot/`](bot/README.md) |

Chat Overlay and Alerts were replaced by ChatGG. `/chat` and `/alerts` redirect, but `/chat/overlay` and
`/alerts/overlay` stay so browser sources people already have in OBS keep working. New Twitch and Kick sign-ins are closed. To delete someone's old one,
delete their row in `users`, which takes everything else with it.

## Stack

- [Next.js](https://nextjs.org) 15 (App Router) + React 19 + TypeScript
- Postgres via [`postgres`](https://github.com/porsager/postgres) — schema in [`db/schema.sql`](db/schema.sql), applied automatically on first connection
- Twitch EventSub and Kick webhooks for alerts; public chat read directly for the overlay
- OAuth tokens encrypted at rest (AES-256-GCM, [`lib/secret.ts`](lib/secret.ts))
- Hosted on Vercel, with a daily cron (`/api/cron/refresh`) that refreshes platform tokens

## Project layout

```
app/(site)/        public pages: home, portrait-clip, streamer-notis, privacy, terms
app/chat/overlay   the older chat browser source, kept for existing OBS setups
app/alerts/overlay the older alerts browser source, kept for existing OBS setups
app/api/           webhooks, overlay settings, cron, featured (Streamer Notis)
bot/               the Streamer Notis Discord bot, not deployed to Vercel
components/        UI (header/footer, samples, overlay feeds, board dashboard)
lib/               chat parsing, alert mapping, auth, db, SEO, tool definitions (lib/tools.ts)
db/schema.sql      database tables
```

## Running locally

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```

The public pages work without any env vars. Sign-in, alerts and Streamer Notis need a database and Twitch / Kick app credentials:

| Variable | Used for |
|---|---|
| `DATABASE_URL` | Postgres connection string |
| `TOKEN_KEY` | Encrypts stored OAuth tokens (16+ random characters) |
| `TWITCH_CLIENT_ID` / `TWITCH_CLIENT_SECRET` | Twitch lookups, badges, and refreshing older sign-ins |
| `KICK_CLIENT_ID` / `KICK_CLIENT_SECRET` | Kick lookups and refreshing older sign-ins |
| `CRON_SECRET` | Protects `/api/cron/refresh` in production |
| `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET` | Discord sign-in on `/streamer-notis` |
| `FEATURED_BOT_KEY` | Shared with the bot, 32+ characters (`openssl rand -hex 32`) |
| `FEATURED_ALLOWED_DISCORD_IDS` | Discord user ids that can manage boards, separated by commas. `*` allows everyone |

The Discord OAuth redirect URL is `<origin>/api/featured/auth/callback`.

## Deploying

Pushing to `main` deploys to production on Vercel. Set the variables above in the Vercel project settings.

---

Made by [Beau Denison](https://x.com/beaudenison).
