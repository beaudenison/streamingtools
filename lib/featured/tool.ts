import type { Tool } from "@/lib/tools";

// Not in the `tools` list yet, so the home page does not show it during the private beta.
export const featured: Tool = {
  name: "Streamer Notis",
  slug: "streamer-notis",
  blurb: "A Discord board that shows who is live on Twitch and Kick.",
  seoTitle: "Streamer Notis board for Discord",
  description:
    "One Discord message that shows which of your featured streamers are live, with the stream title, a screenshot, and links for Twitch and Kick.",
  keywords: ["Discord live board", "Twitch live alert", "Kick live alert", "featured streamers"],
  href: "/streamer-notis",
  icon: "/icons/featured.svg",
  kind: "web",
  cta: "Open",
  platform: "Discord",
  steps: [
    "Sign in with Discord and pick a server you manage.",
    "Add the bot, then choose the channel for the board.",
    "Add streamers by their Twitch name, Kick name, or both.",
    "Save. The board shows up in Discord within a minute.",
  ],
  faqs: [
    {
      q: "Does the board send a new message each time?",
      a: "No. It is one message that changes. If you pick a ping role, the bot also sends a short ping when a stream starts and removes it when the stream ends.",
    },
    {
      q: "What if someone is live on Twitch and Kick?",
      a: "They get one spot with a button for each platform.",
    },
    {
      q: "Who gets the big screenshots?",
      a: "Up to five streamers. Pinned streamers come first, then whoever went live most recently. Everyone else who is live gets a line with links.",
    },
  ],
};
