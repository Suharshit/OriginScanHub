import type { Task } from "@/lib/data";

export function ScopeBadge({ t }: { t: Task }) {
  if (t.scope === "demo") return <span className="badge b-demo">Demo</span>;
  if (t.scope === "stretch") return <span className="badge b-stretch">Demo stretch</span>;
  if (t.scope === "post-demo") return <span className="badge b-post">⏸ post-demo</span>;
  return <span className="badge b-done">Done before hub</span>;
}

export function Bar({ pct, color }: { pct: number; color?: string }) {
  return (
    <div className="bar" aria-label={`${pct}%`}>
      <i style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}
