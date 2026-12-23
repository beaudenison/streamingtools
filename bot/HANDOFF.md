# Streamer Notis handoff

Branch `featured-streamers`. Not merged, not deployed. Merging to `main` deploys to production.

## What it is

One Discord message (Components V2) that shows which featured streamers are live on Twitch and Kick.
It is managed at `/streamer-notis` on the site. The bot runs on Beau's OVH server.

- `lib/featured/board.ts`: types, validation and ordering, shared by site and bot. Keep it import-free.
- `lib/featured/*`, `app/api/featured/*`: Discord sign-in, permission checks, board storage, bot endpoints
- `components/featured/*`, `app/(site)/streamer-notis`: the dashboard
- `bot/`: the bot. Node 22.18+ runs the TypeScript directly, with no build step.
- `db/schema.sql`: four new `featured_*` tables, applied automatically on first connection

## Decisions

- The bot's server never gets the database URL. It uses `/api/featured/bot/config` (every 30s, served from
  cache so the database can sleep) and `/api/featured/bot/report` (only on changes), with one key.
- Pinned streamers first, then most recently live. Five large cards, the rest as lines.
- Offline needs three failed checks in a row. Pings only for streams under 15 minutes old.
- Private beta: `FEATURED_ALLOWED_DISCORD_IDS`. The page is noindex and not on the home page.

## Tested

`cd bot && npm ci && npm run check && npm test` (10 tests). The site API ran against local Postgres
and the dashboard ran in a browser, both with stand-in Discord, Twitch and Kick answers.

Not tested: the real Discord, Twitch and Kick APIs, `install.sh`, and the server.
Check first that a Kick app token can read `GET /public/v1/channels?slug=`.

## To do

1. Done: solid `.fs-save` background.
2. Done: `bot/README.md` and the main README. Also fixed `.vercelignore`: `bot` matched
   `app/api/featured/bot` too, so Vercel left out the bot endpoints. It has to stay `/bot`.
3. Beau creates the Discord app: bot token, client id and secret, and the redirect
   `https://www.streamingtools.xyz/api/featured/auth/callback`.
4. Beau adds to Vercel (Production): `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `FEATURED_BOT_KEY`,
   `FEATURED_ALLOWED_DISCORD_IDS`.
5. Merge when Beau says so, then on the server: clone, `bot/install.sh`, fill in `bot/.env`, run it again.
6. Try it in a private channel with a real stream.

Secrets go straight into Vercel and `bot/.env`, never into chat or git. This repo is public.

Update, December 2026: this is merged and live, and the bot runs on the OVH server as the systemd
service `streamer-notis`. Still to test with a real server: Discord sign-in, adding the bot, and posting a board.
