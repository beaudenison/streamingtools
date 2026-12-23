/** Steps laid out as pieces on an editing timeline, with a playhead running over them. */
export default function Steps({
  title,
  items,
}: {
  title: string;
  items: { title: string; text: string }[];
}) {
  return (
    <section className="wrap block">
      <h2>{title}</h2>
      <div className="track">
        <ol style={{ "--count": items.length } as React.CSSProperties}>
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
