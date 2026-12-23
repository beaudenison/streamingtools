import type { CSSProperties, ReactNode } from "react";

/** Decoration at different depths. Deeper numbers move further as the page scrolls. */
export default function Floaters({
  kind,
  items,
}: {
  kind: string;
  items: { x: number; y: number; depth: number; size?: number; turn?: number; body?: ReactNode }[];
}) {
  return (
    <div className="floaters" aria-hidden="true">
      {items.map((item, index) => (
        <span
          key={index}
          className={`floater ${kind}`}
          style={
            {
              left: `${item.x}%`,
              top: `${item.y}%`,
              "--d": item.depth,
              "--size": item.size ?? 1,
              "--tilt": `${item.turn ?? 0}deg`,
            } as CSSProperties
          }
        >
          {item.body}
        </span>
      ))}
    </div>
  );
}
