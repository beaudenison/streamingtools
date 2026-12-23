import type { Faq } from "@/lib/seo";

export type Tool = {
  name: string;
  /** A path on this site, or a full address for a tool that lives elsewhere. */
  href: string;
  icon: string;
  blurb: string;
  seoTitle: string;
  description: string;
  keywords: string[];
  steps: { title: string; text: string }[];
  faqs: Faq[];
};

export const storeUrl = "https://apps.microsoft.com/detail/9NKKV0ZWGV09";
export const installerUrl = "https://github.com/beaudenison/portrait-clip/releases/latest";
export const chatggUrl = "https://chatgg.app";

export const portraitClip: Tool = {
  name: "Portrait Clip",
  href: "/portrait-clip",
  icon: "/icons/portrait-clip.png",
  blurb: "Turn stream recordings into vertical clips.",
  seoTitle: "Portrait Clip: vertical clips from OBS recordings",
  description:
    "Turn OBS and Streamlabs recordings into 9:16 clips for TikTok, YouTube Shorts, and Instagram Reels. Free on the Microsoft Store, with no account and no watermark.",
  keywords: [
    "Portrait Clip",
    "vertical clips",
    "OBS",
    "Streamlabs",
    "YouTube Shorts",
    "TikTok",
    "Reels",
    "facecam",
    "gameplay crop",
    "Windows",
    "Microsoft Store",
  ],
  steps: [
    {
      title: "Open a recording",
      text: "Import an MP4, MOV, MKV, WEBM, or AVI you already have.",
    },
    {
      title: "Frame it",
      text: "Your camera starts on top with the gameplay below. Drag either box to move or zoom.",
    },
    {
      title: "Trim it",
      text: "Scrub to the moment, split, and delete what you don’t need.",
    },
    {
      title: "Save the clip",
      text: "Export at 720p or 1080p, 30 or 60 fps. It’s ready to post.",
    },
  ],
  faqs: [
    {
      q: "Is it really free?",
      a: "Yes. There’s no account, no watermark, and nothing to buy.",
    },
    {
      q: "Does it upload my videos?",
      a: "No. Everything happens on your PC, and the finished clip saves to a folder you choose.",
    },
    {
      q: "Which PCs does it run on?",
      a: "Windows 10 (version 2004 or newer) and Windows 11. It uses your graphics card to export when it can, and works without one too.",
    },
    {
      q: "Can I make square or landscape clips?",
      a: "Yes. Vertical is the default, and you can switch the shape in the editor. You can also save your own layouts.",
    },
    {
      q: "Can I join clips together?",
      a: "Yes. Stitch finished clips into a montage with a cut, fade, swipe, or squeeze between them.",
    },
    {
      q: "Can I install it without the Microsoft Store?",
      a: "Yes. There’s also a normal installer on GitHub. Windows may warn that it’s unsigned: choose More info, then Run anyway.",
    },
  ],
};

export const chatGG: Tool = {
  name: "ChatGG",
  href: chatggUrl,
  icon: "/icons/chatgg.svg",
  blurb: "Twitch and Kick chat in one feed.",
  seoTitle: "ChatGG",
  description:
    "Read, reply to, and moderate Twitch and Kick chat together, then show it on stream with one OBS overlay that includes follows, subs, and raids.",
  keywords: [],
  steps: [],
  faqs: [],
};

export const streamerNotis: Tool = {
  name: "Streamer Notis",
  href: "/streamer-notis",
  icon: "/icons/streamer-notis.svg",
  blurb: "A Discord board that shows who’s live.",
  seoTitle: "Streamer Notis: a live board for your Discord",
  description:
    "Show your Discord which of your streamers are live on Twitch and Kick, in one message that keeps itself up to date.",
  keywords: [
    "Discord live notifications",
    "Discord bot",
    "Twitch live alert Discord",
    "Kick live alert Discord",
    "stream notifications",
  ],
  steps: [
    { title: "Sign in with Discord", text: "Pick a server you manage and add the bot." },
    { title: "Add your streamers", text: "Use their Twitch name, their Kick name, or both." },
    {
      title: "Choose a channel",
      text: "Save, and the board shows up in Discord within a minute or two.",
    },
  ],
  faqs: [
    {
      q: "Will it fill my channel with messages?",
      a: "No. It’s one message that updates itself. If you turn on pings, the bot sends a short one when a stream starts and removes it when the stream ends.",
    },
    {
      q: "Can every server have its own list?",
      a: "Yes. Each server has its own streamers, channel, and look.",
    },
    {
      q: "What if someone is live on Twitch and Kick?",
      a: "They get one spot on the board with a button for each.",
    },
    {
      q: "Who gets the big pictures?",
      a: "Up to five streamers. The ones you pin come first, then whoever went live most recently. Everyone else who’s live is listed below them.",
    },
    {
      q: "Can the bot read our messages?",
      a: "It doesn’t read or store what people write. It only posts and updates the board.",
    },
  ],
};

export const tools: Tool[] = [portraitClip, chatGG, streamerNotis];

export function isExternal(href: string) {
  return href.startsWith("http");
}
