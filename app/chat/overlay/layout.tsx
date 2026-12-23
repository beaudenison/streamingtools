import type { Metadata } from "next";
import "../../overlay.css";

export const metadata: Metadata = {
  title: "Chat Overlay",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function OverlayLayout({ children }: { children: React.ReactNode }) {
  return <div className="chat-overlay-root">{children}</div>;
}
