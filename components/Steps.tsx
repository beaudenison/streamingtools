import type { CSSProperties } from "react";

/** Steps as pieces on an editing timeline. The playhead follows the scroll. */
export default function Steps({ title, items }: { title: string; items: { title: string; text: string }[] }) {
  return (
    <section className="wrap block">
      <h2>{title}</h2>
      <div className="track" data-scroll="enter" style={{ "--count": items.length } as CSSProperties}>
        <ol>
          {items.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <span className="playhead" aria-hidden="true" />
      </div>
    </section>
  );
}
