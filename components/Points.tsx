/** Short facts about a tool. */
export default function Points({ items }: { items: string[] }) {
  return (
    <ul className="points">
      {items.map((item) => (
        <li key={item}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m3 8.5 3.2 3.2L13 5" />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}
