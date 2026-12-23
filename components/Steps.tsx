import Letters from "@/components/Letters";

/** Steps laid out as pieces on an editing timeline, with a playhead that follows the scroll. */
export default function Steps({
  title,
  items,
}: {
  title: string;
  items: { title: string; text: string }[];
}) {
  return (
    <section className="wrap block">
      <h2 data-p="">
        <Letters text={title} />
      </h2>
      <div className="track" data-p="" style={{ "--count": items.length } as React.CSSProperties}>
        <ol>
          {items.map((step, index) => (
            <li key={step.title} style={{ "--i": index } as React.CSSProperties}>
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
