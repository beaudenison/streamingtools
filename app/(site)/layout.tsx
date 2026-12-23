import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Analytics } from "@vercel/analytics/next";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="site">
        <a href="#content" className="skip">
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
      </div>
      <Analytics />
    </>
  );
}
