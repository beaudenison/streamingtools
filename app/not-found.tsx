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
      <main className="wrap lost" id="content">
        <h1>This page is offline</h1>
        <p>The link might be old, or the page moved. The tools are all still here.</p>
        <Link className="btn" href="/">
          See all tools
        </Link>
      </main>
      <Footer />
    </div>
  );
}
