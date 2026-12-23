import ToolLink from "@/components/ToolLink";
import { tools, type Tool } from "@/lib/tools";

/** Links to the other tools, at the end of a tool's page. */
export default function MoreTools({ except }: { except: Tool }) {
  return (
    <section className="wrap block">
      <h2>Also free</h2>
      <div className="more">
        {tools
          .filter((tool) => tool !== except)
          .map((tool) => (
            <ToolLink key={tool.name} href={tool.href} className="more-tool">
              <img src={tool.icon} alt="" width={56} height={56} loading="lazy" />
              <span>
                <b>{tool.name}</b>
                {tool.description}
              </span>
            </ToolLink>
          ))}
      </div>
    </section>
  );
}
