import type { Faq as FaqItem } from "@/lib/seo";

export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <section className="block">
      <h2>Questions</h2>
      <dl className="faq">
        {items.map((item) => (
          <div key={item.q}>
            <dt>{item.q}</dt>
            <dd>{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
