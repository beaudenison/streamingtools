import AccountPanel from "@/components/account/AccountPanel";
import { viewer } from "@/lib/auth/session";
import { pageMeta } from "@/lib/seo";
import { chatggUrl } from "@/lib/tools";

export const dynamic = "force-dynamic";

export const metadata = {
  ...pageMeta({
    title: "Account",
    description:
      "Manage or delete a Twitch or Kick sign-in used by the older Chat Overlay and Alerts.",
    path: "/account",
  }),
  robots: { index: false, follow: false },
};

const errors: Record<string, string> = {
  setup: "Sign-in isn’t set up on this server yet.",
  denied: "The sign-in was cancelled.",
  linked: "That channel is already on another sign-in.",
  taken: "Disconnect the channel already here before connecting a different one.",
  failed: "Sign-in didn’t finish. Try again.",
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const me = await viewer();
  const error = query.error ? errors[query.error] || "" : "";

  return (
    <main className="wrap main narrow" id="content">
      <div className="intro">
        <h1>Your sign-in</h1>
        <p>
          This is only for the older Chat Overlay and Alerts. Overlays already in your OBS keep working
          while you stay connected here.
        </p>
      </div>
      <AccountPanel viewer={me} error={error} />
      <p className="moved">
        Setting up something new? Use <a href={chatggUrl}>ChatGG</a> for chat and alerts.
      </p>
    </main>
  );
}
