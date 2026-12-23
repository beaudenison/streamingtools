import Letters from "@/components/Letters";
import type { Faq as FaqItem } from "@/lib/seo";

export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <section className="wrap block faq">
      <h2 data-p="">
        <Letters text="Questions" />
      </h2>
      <dl>
        {items.map((item) => (
          <div key={item.q} data-p="">
            <dt>{item.q}</dt>
            <dd>{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
