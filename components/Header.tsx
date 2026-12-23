"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isExternal, tools } from "@/lib/tools";

export default function Header() {
  const path = usePathname();
  return (
    <header className="header">
      <div className="wrap header-inner">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden />
          Streaming Tools
        </Link>
        <nav className="nav" aria-label="Tools">
          {tools.map((tool) =>
            isExternal(tool.href) ? (
              <a key={tool.name} href={tool.href} target="_blank" rel="noopener noreferrer">
                {tool.name}
                <svg viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M4 2h6v6M10 2 2 10" />
                </svg>
              </a>
            ) : (
              <Link
                key={tool.name}
                href={tool.href}
                aria-current={path === tool.href ? "page" : undefined}
              >
                {tool.name}
              </Link>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}
