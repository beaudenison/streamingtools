import Link from "next/link";
import Letters from "@/components/Letters";
import ToolLink from "@/components/ToolLink";
import { tools } from "@/lib/tools";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <nav className="footer-nav" aria-label="Site">
          {tools.map((tool) => (
            <ToolLink key={tool.name} href={tool.href}>
              {tool.name}
            </ToolLink>
          ))}
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
        <a
          href="https://x.com/beaudenison"
          target="_blank"
          rel="noopener noreferrer"
          className="social-link"
          aria-label="Beau on X"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>
      </div>
      <p className="wordmark" data-p="" aria-hidden="true">
        <Letters text="Streaming Tools" />
      </p>
    </footer>
  );
}
