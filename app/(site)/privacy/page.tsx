import Link from "next/link";
import { pageMeta } from "@/lib/seo";

const privacyDescription =
  "How Portrait Clip, Streamer Notis, and this website handle your information.";

export const metadata = pageMeta({
  title: "Privacy",
  description: privacyDescription,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main className="wrap main narrow" id="content">
      <div className="intro">
        <h1>Privacy</h1>
        <p>
          How Portrait Clip, Streamer Notis, and this website handle your information. Updated December 22,
          2026.
        </p>
      </div>

      <section className="prose">
        <h2>Portrait Clip</h2>
        <ul>
          <li>The app runs on your Windows PC. It has no account.</li>
          <li>
            Your videos, clips, layouts, and settings stay on that PC. Compile
            uses FFmpeg locally. The app does not upload them.
          </li>
          <li>The app does not include its own analytics.</li>
          <li>
            If you install from the Microsoft Store, Microsoft handles the
            download. That is covered by the{" "}
            <a href="https://privacy.microsoft.com/">Microsoft Privacy Statement</a>.
          </li>
        </ul>
      </section>

      <section className="prose">
        <h2>This website</h2>
        <ul>
          <li>
            You can browse the site without signing in. Streamer Notis uses Sign in with Discord. ChatGG is a
            separate site with its <a href="https://chatgg.app/privacy">own privacy policy</a>.
          </li>
          <li>The site does not use advertising or analytics cookies. A sign-in sets one cookie to keep you signed in.</li>
          <li>
            The site counts page views with Vercel Web Analytics. It sets no
            cookies and does not follow you to other sites. Vercel describes it
            in its{" "}
            <a href="https://vercel.com/docs/analytics/privacy-policy">
              analytics privacy notes
            </a>
            . The chat and alert overlays are not counted.
          </li>
          <li>
            The site is hosted by Vercel. Serving a page includes ordinary
            connection data, such as an IP address. Vercel describes that in
            its{" "}
            <a href="https://vercel.com/legal/privacy-policy">privacy policy</a>.
          </li>
        </ul>
      </section>

      <section className="prose">
        <h2>Streamer Notis</h2>
        <ul>
          <li>
            Sign in with Discord stores your Discord id, display name, the names
            of servers you can manage, and an encrypted access token. They are
            deleted when you sign out, or after 7 days.
          </li>
          <li>
            For each server with the bot, the site stores the server name, the
            channels and roles you can pick, the board settings, and the public
            Twitch and Kick channel names on the board. Removing the bot deletes
            the channel and role list. The board settings stay in case you add it
            back.
          </li>
          <li>The bot does not read or store Discord messages from people.</li>
        </ul>
      </section>

      <section className="prose">
        <h2>Older Chat Overlay and Alerts</h2>
        <p>
          These are no longer offered, but overlays already set up in OBS keep working. You can{" "}
          <Link href="/account">see or delete your sign-in</Link> at any time.
        </p>
        <ul>
          <li>
            The chat overlay loads a channel’s public chat from Twitch or Kick in your browser source.
          </li>
          <li>
            A Kick channel lookup passes through this site on its way to Kick.
            The channel name is not saved.
          </li>
          <li>
            A sign-in stores the Twitch or Kick id, login, and display name, the
            permissions you granted, and encrypted access and refresh tokens.
          </li>
          <li>
            Chat settings store the channel names and the look. The alert settings
            store the look and the overlay key.
          </li>
          <li>
            An alert keeps the name, event type, amount, and message long enough
            for the overlay to show it, then it is deleted. Chat messages are not
            stored.
          </li>
          <li>
            Disconnect and Delete remove the tokens and the webhook subscriptions.
            Disconnecting the last channel deletes the saved chat look and the
            alert link.
          </li>
        </ul>
      </section>

      <section className="prose">
        <h2>Contact</h2>
        <ul>
          <li>
            Questions about this policy:{" "}
            <a href="https://x.com/beaudenison">@beaudenison</a>.
          </li>
        </ul>
      </section>
    </main>
  );
}
