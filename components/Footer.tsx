import Link from "next/link";
import Mark from "@/components/Mark";
import ToolLink from "@/components/ToolLink";
import { tools } from "@/lib/tools";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-about">
          <Link href="/" className="brand">
            <Mark />
            Streaming Tools
          </Link>
          <p>
            Free tools for streamers, made by{" "}
            <a href="https://x.com/beaudenison" target="_blank" rel="noopener noreferrer">
              Beau Denison
            </a>
            . Found a bug or want something added? Message me on X.
          </p>
        </div>
        <nav className="footer-nav" aria-label="Tools and policies">
          <ul>
            {tools.map((tool) => (
              <li key={tool.name}>
                <ToolLink href={tool.href}>{tool.name}</ToolLink>
              </li>
            ))}
          </ul>
          <ul>
            <li>
              <a href="https://x.com/beaudenison" target="_blank" rel="noopener noreferrer">
                X
              </a>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
            <li>
              <Link href="/terms">Terms</Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
