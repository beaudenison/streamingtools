import type { Metadata } from "next";
import "../../overlay.css";

export const metadata: Metadata = {
  title: "Alerts",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function AlertsOverlayLayout({ children }: { children: React.ReactNode }) {
  return <div className="alert-overlay-root">{children}</div>;
}
