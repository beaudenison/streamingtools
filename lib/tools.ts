import type { Faq } from "@/lib/seo";

export type Tool = {
  name: string;
  /** A path on this site, or a full address for a tool that lives elsewhere. */
  href: string;
  icon: string;
  blurb: string;
  seoTitle: string;
  description: string;
  features: { title: string; text: string }[];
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
  blurb: "Vertical clips from your recordings.",
  seoTitle: "Portrait Clip: Free Vertical Clip Maker for OBS Recordings",
  description:
    "Turn OBS and Streamlabs recordings into vertical clips for TikTok, Shorts, and Reels, with your facecam on top. Free for Windows, no watermark, no account.",
  features: [],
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
      q: "How do I turn an OBS recording into a TikTok?",
      a: "Open the recording in Portrait Clip, line up the camera box and the gameplay box, trim it, and export. You get a vertical 9:16 video you can upload to TikTok, YouTube Shorts, or Instagram Reels.",
    },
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
  features: [],
  steps: [],
  faqs: [],
};

export const streamerNotis: Tool = {
  name: "Streamer Notis",
  href: "/streamer-notis",
  icon: "/icons/streamer-notis.svg",
  blurb: "A Discord board that shows who’s live.",
  seoTitle: "Streamer Notis: Discord Bot for Twitch and Kick Live Alerts",
  description:
    "A free Discord bot that shows who’s live on Twitch and Kick, in one message that updates itself. Pick your streamers, pick a channel, and you’re done.",
  features: [
    {
      title: "One message, always current",
      text: "When someone goes live, the board moves to the bottom of the channel so nobody has to scroll for it. Everything else updates in place.",
    },
    {
      title: "Twitch and Kick together",
      text: "Someone streaming on both gets one spot, with a button for each.",
    },
    {
      title: "Your main streamers on top",
      text: "Pin them and they get the big pictures first, up to five at a time. Everyone else who’s live is listed below.",
    },
    {
      title: "Pings that clean up",
      text: "Pick a role to ping when someone goes live. The ping is removed when the stream ends.",
    },
    {
      title: "Matches your server",
      text: "Choose the title, the stripe color, and whether to list who’s offline.",
    },
    {
      title: "Set up in your browser",
      text: "Add people, reorder them, and see a preview before anything reaches Discord.",
    },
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
      q: "Is Streamer Notis free?",
      a: "Yes. Adding the bot and running a board costs nothing.",
    },
    {
      q: "Will it fill my channel with messages?",
      a: "No. There’s only ever one board. When someone goes live, the bot posts it again at the bottom of the channel and deletes the old one. It also sends one line saying who went live, so your notification makes sense, and removes it when the stream ends.",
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

/** A paid service with its own site. Kept out of `tools`, which is the free ones. */
export const streamSetup = {
  name: "StreamSetup",
  href: "https://streamsetup.live",
  icon: "/icons/streamsetup.svg",
};

export const homeFaqs: Faq[] = [
  {
    q: "Are these tools really free?",
    a: "Yes. Portrait Clip, ChatGG, and Streamer Notis are all free to use. StreamSetup is the only one you pay for, because we build your setup for you and keep it running.",
  },
  {
    q: "Do they work with Kick?",
    a: "Yes. ChatGG and Streamer Notis cover Twitch and Kick together. Portrait Clip works with any recording, wherever you stream.",
  },
  {
    q: "Do I need an account?",
    a: "Not for Portrait Clip. Streamer Notis uses your Discord sign-in, so it knows which servers you can manage.",
  },
  {
    q: "Do I have to use OBS?",
    a: "No. Portrait Clip opens MP4, MOV, MKV, WEBM, and AVI files from any recorder, including Streamlabs. Streamer Notis runs in Discord.",
  },
];

export const tools: Tool[] = [portraitClip, chatGG, streamerNotis];

/** Everything the site links to from its menus. */
export const menu = [...tools, streamSetup];

export function isExternal(href: string) {
  return href.startsWith("http");
}
