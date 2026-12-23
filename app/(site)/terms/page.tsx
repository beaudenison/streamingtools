import Link from "next/link";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Terms: Streaming Tools",
  ownImage: false,
  description: "The terms for using Streaming Tools, Portrait Clip, and Streamer Notis.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <main className="wrap main narrow" id="content">
      <div className="intro">
        <h1>Terms</h1>
        <p>
          These cover this website, Portrait Clip, and the Streamer Notis Discord bot. By using them, you
          agree to these terms. Updated December 22, 2026.
        </p>
      </div>

      <section className="prose">
        <h2>Using the tools</h2>
        <ul>
          <li>The tools are free. You can stop using them at any time.</li>
          <li>
            Follow the law and the rules of the services you use them with, including Discord, Twitch, and
            Kick.
          </li>
          <li>Only make clips from recordings you have the right to use.</li>
          <li>
            Don’t try to break, overload, or get around the limits of the site or the bot, or use them to
            harass anyone or send spam.
          </li>
        </ul>
      </section>

      <section className="prose">
        <h2>Streamer Notis</h2>
        <ul>
          <li>Only add the bot to servers you’re allowed to manage.</li>
          <li>
            You choose the streamers, the channel, and any role it pings. You’re responsible for those choices
            in your server.
          </li>
          <li>
            Live status comes from Twitch and Kick. It can be late, missing, or wrong, so don’t rely on it for
            anything important.
          </li>
          <li>Remove the bot from your server to stop using it. Access can be ended for misuse.</li>
        </ul>
      </section>

      <section className="prose">
        <h2>Your content</h2>
        <ul>
          <li>Your recordings, clips, and settings are yours.</li>
          <li>
            The <Link href="/privacy">privacy page</Link> explains what’s stored and how to delete it.
          </li>
        </ul>
      </section>

      <section className="prose">
        <h2>No warranty</h2>
        <ul>
          <li>
            The tools are provided as they are, without warranties of any kind. They may change, break, or
            shut down.
          </li>
          <li>
            As far as the law allows, Beau Denison isn’t liable for losses that come from using them or not
            being able to use them.
          </li>
          <li>
            Streaming Tools isn’t made or endorsed by Discord, Twitch, Kick, OBS, Streamlabs, or Microsoft.
          </li>
        </ul>
      </section>

      <section className="prose">
        <h2>Changes and contact</h2>
        <ul>
          <li>If these terms change, the new version and its date will be on this page.</li>
          <li>
            Questions: <a href="https://x.com/beaudenison">@beaudenison</a> on X.
          </li>
        </ul>
      </section>
    </main>
  );
}
