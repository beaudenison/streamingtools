import type { Metadata } from "next";
import Link from "next/link";
import Beams from "@/components/Beams";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Letters from "@/components/Letters";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="site">
      <Header />
      <main className="stage stage-empty" id="content" data-scene="">
        <Beams />
        <div className="wrap stage-copy">
          <h1>
            <Letters text="Nothing on stage here" />
          </h1>
          <p>This page doesn’t exist. The link may be old, or the page may have moved.</p>
          <Link className="btn" href="/">
            See all tools
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
