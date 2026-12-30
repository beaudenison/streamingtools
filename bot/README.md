# Streamer Notis bot

Keeps one Discord message up to date with who is live on Twitch and Kick, and moves it to the bottom of
the channel when a stream starts, with a line of text that says who went live. Boards are set up at
[streamingtools.xyz/streamer-notis](https://www.streamingtools.xyz/streamer-notis). This is the part that talks to Discord.

It runs on a small Ubuntu server, or any Linux machine with systemd that stays on. It only makes outgoing
connections, so there are no ports to open on the router.

## Before you start

You need:

- **A Discord app** from the [Developer Portal](https://discord.com/developers/applications), with its bot
  token. No privileged intents are needed.
- **`FEATURED_BOT_KEY`**, the same value as in the Vercel project. The site has to be deployed with it.
- **The Twitch and Kick app credentials** the site uses. Vercel can't show them again once they are saved
  as sensitive. If you don't have the Twitch secret and make a new one, the old one stops working, so
  update `TWITCH_CLIENT_SECRET` in Vercel and redeploy too.

## Install Node

The bot needs Node 22.18 or newer. Check with `node --version`. If it is missing or older, on
Raspberry Pi OS, Debian or Ubuntu:

```bash
sudo apt-get update && sudo apt-get install -y curl git
curl -fsSL https://deb.nodesource.com/setup_24.x -o nodesource_setup.sh
sudo -E bash nodesource_setup.sh
sudo apt-get install -y nodejs
node --version
```

This needs a 64-bit system: `uname -m` should say `aarch64` or `x86_64`.

## Install the bot

As your normal user, not root:

```bash
git clone https://github.com/beaudenison/streamingtools.git
cd streamingtools/bot
./install.sh        # creates bot/.env
nano .env           # fill it in
./install.sh        # installs and starts the service
```

Keep the whole repo. The bot uses `lib/featured/board.ts` from the site.

| Variable | Value |
|---|---|
| `DISCORD_TOKEN` | Developer Portal → your app → Bot → Token |
| `FEATURED_BOT_KEY` | The same value as in Vercel |
| `TWITCH_CLIENT_ID` / `TWITCH_CLIENT_SECRET` | The site's Twitch app |
| `KICK_CLIENT_ID` / `KICK_CLIENT_SECRET` | The site's Kick app |
| `SITE_URL` | Leave as it is. It has to be the final address, because redirects are refused |

`.env` holds secrets. It is ignored by git and only your user can read it. Never commit it or paste it anywhere.

## Add it to a server

1. Sign in at `/streamer-notis`, pick the server, and use **Add the bot**.
2. Wait up to a minute, then use **I added it**.
3. Pick a channel, add streamers, and save.

The bot needs View Channel, Send Messages, Embed Links, Attach Files and Read Message History in
that channel. For pings, the role has to allow anyone to mention it.

In Discord, people with Manage Server can use `/notis refresh` to redraw the board and
`/notis dashboard` to get the link.

## Day to day

```bash
systemctl status streamer-notis          # is it running?
journalctl -u streamer-notis -f          # live log
sudo systemctl restart streamer-notis    # after changing .env
```

It starts by itself after a reboot. To update:

```bash
cd ~/streamingtools && git pull && bot/install.sh
```

To remove it:

```bash
sudo systemctl disable --now streamer-notis
sudo rm /etc/systemd/system/streamer-notis.service
sudo systemctl daemon-reload
```

`state.json` remembers the last settings and which messages belong to the bot. If it is lost, the bot
looks for its board among the last 50 messages in the channel before it posts a new one.

## If something is wrong

A healthy log says `Signed in as …` and then stays quiet.

| Log says | Meaning |
|---|---|
| `Missing in .env: …` | Fill in those values, then restart |
| `An invalid token was provided` or `TOKEN_INVALID` | `DISCORD_TOKEN` is wrong or was reset |
| `config: site … 401` | `FEATURED_BOT_KEY` doesn't match Vercel, is under 32 characters, or the site was not redeployed after adding it |
| `config: site … 404` | The site is not deployed with Streamer Notis yet |
| `config: fetch failed` | No internet, or `SITE_URL` redirects. Use the `www` address |
| `twitch: token …` / `kick: token …` | The client id or secret for that platform is wrong |
| `kick: api.kick.com 401` or `403` | Kick refused the app's access to channel info |
| `board …: Missing Access` / `Missing Permissions` | Check the bot's permissions in the board channel |

If one platform fails, the other keeps working, and streamers keep their last known status.

## Development

```bash
npm ci
npm run check   # types
npm test
```

Node runs the TypeScript directly, so there is no build step.
