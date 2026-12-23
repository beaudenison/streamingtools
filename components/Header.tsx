"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Mark from "@/components/Mark";
import Motion from "@/components/Motion";
import ToolLink from "@/components/ToolLink";
import { isExternal, tools } from "@/lib/tools";

export default function Header() {
  const path = usePathname();
  return (
    <header className="header">
      <Motion />
      <div className="wrap header-inner">
        <Link href="/" className="brand">
          <Mark />
          Streaming Tools
        </Link>
        <nav className="nav" aria-label="Tools">
          {tools.map((tool) => (
            <ToolLink key={tool.name} href={tool.href} current={path === tool.href}>
              {tool.name}
              {isExternal(tool.href) ? (
                <svg viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M4 2h6v6M10 2 2 10" />
                </svg>
              ) : null}
            </ToolLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
