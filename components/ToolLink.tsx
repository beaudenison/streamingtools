import Link from "next/link";
import type { ReactNode } from "react";
import { isExternal } from "@/lib/tools";

/** A normal link for this site, or a new tab for anything elsewhere. */
export default function ToolLink({
  href,
  className,
  current,
  children,
}: {
  href: string;
  className?: string;
  current?: boolean;
  children: ReactNode;
}) {
  if (!isExternal(href)) {
    return (
      <Link href={href} className={className} aria-current={current ? "page" : undefined}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
