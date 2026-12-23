import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="site">
      <Header />
      <main className="wrap main" id="content">
        <div className="intro">
          <h1>This page doesn’t exist</h1>
          <p>The link may be old, or the page may have moved.</p>
        </div>
        <Link className="btn" href="/">
          See all tools
        </Link>
      </main>
      <Footer />
    </div>
  );
}
