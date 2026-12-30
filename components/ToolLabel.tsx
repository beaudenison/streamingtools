import type { Tool } from "@/lib/tools";

/** A tool's icon and name, above the line that says what it does. */
export default function ToolLabel({ tool }: { tool: Pick<Tool, "name" | "icon"> }) {
  return (
    <p className="tool-label">
      <img src={tool.icon} alt="" width={36} height={36} />
      {tool.name}
    </p>
  );
}
