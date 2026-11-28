import Shell from "../components/Shell";
import { Bar } from "../components/Badges";
import { MILESTONES, PEOPLE, TASKS, TIMELINE_END, TIMELINE_START, VIVA_END, VIVA_START, type Task } from "@/lib/data";
import { getStates, requireUser, type TaskState } from "@/lib/server";
import { DAY, burndown, daysBetween, done, fmtDate, overdue, perPerson, tally, toDay, todayISO } from "@/lib/stats";

export const dynamic = "force-dynamic";

const COLORS = { done: "var(--good)", over: "var(--bad)", demo: "var(--accent)", stretch: "var(--warn)" };

function Timeline({ states }: { states: Map<string, TaskState> }) {
  const tasks = TASKS.filter((t) => (t.scope === "demo" || t.scope === "stretch") && t.start);
  const ordered = PEOPLE.flatMap((p) => tasks.filter((t) => t.owner === p.id).sort((a, b) => a.start!.localeCompare(b.start!)));
  const days = daysBetween(TIMELINE_START, TIMELINE_END) + 1;
  const left = 250, width = 1060, top = 46, row = 24;
  const dayW = (width - left - 10) / days;
  const x = (iso: string) => left + daysBetween(TIMELINE_START, iso) * dayW;
  const height = top + ordered.length * row + 16;
  const today = todayISO();
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Timeline of demo tasks to the viva">
      <rect x={x(VIVA_START)} y={top - 6} width={(daysBetween(VIVA_START, VIVA_END) + 1) * dayW} height={height - top} fill="var(--post-soft)" />
      {Array.from({ length: days }, (_, i) => {
        const iso = new Date(toDay(TIMELINE_START) + i * DAY).toISOString().slice(0, 10);
        return (
          <g key={iso}>
            <line x1={x(iso)} x2={x(iso)} y1={top - 6} y2={height - 10} stroke="var(--line)" />
            <text x={x(iso) + dayW / 2} y={top - 12} textAnchor="middle">{new Date(toDay(iso)).getUTCDate()}</text>
          </g>
        );
      })}
      <text x={6} y={top - 12} style={{ fontWeight: 600 }}>Task (Nov 28 → Dec 13)</text>
      {MILESTONES.map((m, i) => (
        <g key={m.label}>
          <line x1={x(m.date)} x2={x(m.date)} y1={top - 6} y2={height - 10} stroke="var(--muted)" strokeDasharray="3 3" />
          <text x={x(m.date) + 3} y={i % 2 ? 22 : 10} style={{ fontWeight: 600, fill: "var(--ink)" }}>{m.label}</text>
        </g>
      ))}
      {today >= TIMELINE_START && today <= TIMELINE_END && (
        <line x1={x(today) + dayW / 2} x2={x(today) + dayW / 2} y1={top - 6} y2={height - 10} stroke="var(--bad)" strokeWidth={2} />
      )}
      {ordered.map((t, i) => {
        const y = top + i * row;
        const isDone = done(t, states);
        const color = isDone ? COLORS.done : overdue(t, states) ? COLORS.over : t.scope === "stretch" ? COLORS.stretch : COLORS.demo;
        const x0 = x(t.start!);
        const w = Math.max(dayW * 0.8, (daysBetween(t.start!, t.due) + 1) * dayW - 4);
        return (
          <g key={t.id}>
            <text x={6} y={y + 15} style={{ fill: "var(--ink)" }}>
              {t.id} {t.title.length > 30 ? t.title.slice(0, 29) + "…" : t.title}
            </text>
            <a href={`/people/${t.owner}#${t.id}`}>
              <rect x={x0 + 2} y={y + 4} width={w} height={row - 8} rx={4} fill={color} opacity={isDone ? 0.55 : 0.9}>
                <title>{`${t.id} ${t.title} · ${fmtDate(t.start!)} → ${fmtDate(t.due)}${isDone ? " · done" : ""}`}</title>
              </rect>
            </a>
          </g>
        );
      })}
    </svg>
  );
}

function Burndown({ states }: { states: Map<string, TaskState> }) {
  const { total, points } = burndown(states, TIMELINE_START, "2026-12-05");
  const W = 520, H = 220, L = 34, B = 26, T = 12;
  const x = (i: number) => L + (i * (W - L - 10)) / (points.length - 1);
  const y = (v: number) => T + (H - T - B) * (1 - v / Math.max(1, total));
  const ideal = points.map((p, i) => `${x(i)},${y(p.ideal)}`).join(" ");
  const actual = points.filter((p) => p.actual !== null).map((p, i) => `${x(i)},${y(p.actual!)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Demo burndown">
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={L} x2={W - 10} y1={y(total * f)} y2={y(total * f)} stroke="var(--line)" />
          <text x={L - 6} y={y(total * f) + 4} textAnchor="end">{Math.round(total * f)}</text>
        </g>
      ))}
      {points.map((p, i) => (
        <text key={p.date} x={x(i)} y={H - 8} textAnchor="middle">{new Date(toDay(p.date)).getUTCDate()}</text>
      ))}
      <polyline points={ideal} fill="none" stroke="var(--muted)" strokeDasharray="4 4" strokeWidth={1.5} />
      {actual && <polyline points={actual} fill="none" stroke="var(--accent)" strokeWidth={2.5} />}
      {points.map((p, i) => p.actual !== null && <circle key={p.date} cx={x(i)} cy={y(p.actual)} r={3} fill="var(--accent)" />)}
    </svg>
  );
}

export default async function Stats() {
  const user = await requireUser();
  const states = await getStates();
  const people = perPerson(states);
  const demo = tally(TASKS.filter((t) => t.scope === "demo"), states);
  const stretch = tally(TASKS.filter((t) => t.scope === "stretch"), states);
  const post = tally(TASKS.filter((t) => t.scope === "post-demo"), states);
  const all = tally(TASKS, states);
  const late = TASKS.filter((t) => overdue(t, states)).sort((a, b) => a.due.localeCompare(b.due));
  const lateDemo = late.filter((t) => t.scope !== "post-demo");
  const latePost = late.filter((t) => t.scope === "post-demo");
  const row = (t: Task) => (
    <tr key={t.id}>
      <td><a href={`/people/${t.owner}#${t.id}`}>{t.id}</a></td>
      <td>{t.title}</td>
      <td>{t.owner}</td>
      <td>{fmtDate(t.due)}</td>
    </tr>
  );
  return (
    <Shell user={user}>
      <h1>Where we are</h1>
      <p className="muted">Live from the ticks. Demo on Sat Dec 5, Gate 2 on Sun Dec 6, viva in the week of Dec 7–13.</p>

      <div className="grid g3" style={{ marginTop: 14 }}>
        <div className="panel"><div className="kpi">{demo.pct}% <small>demo tasks · {demo.done}/{demo.total}</small></div><Bar pct={demo.pct} /></div>
        <div className="panel"><div className="kpi">{stretch.pct}% <small>demo stretch · {stretch.done}/{stretch.total}</small></div><Bar pct={stretch.pct} color="var(--warn)" /></div>
        <div className="panel"><div className="kpi">{all.pct}% <small>whole project · {all.done}/{all.total}</small></div><Bar pct={all.pct} color="var(--post)" /></div>
      </div>

      <h2>Timeline to the viva</h2>
      <div className="panel">
        <Timeline states={states} />
        <div className="legend">
          <span><i style={{ background: COLORS.demo }} />Demo task</span>
          <span><i style={{ background: COLORS.stretch }} />Demo stretch</span>
          <span><i style={{ background: COLORS.done }} />Done</span>
          <span><i style={{ background: COLORS.over }} />Overdue</span>
          <span><i style={{ background: "var(--post-soft)" }} />Viva week</span>
          <span><i style={{ background: "var(--bad)", width: 3 }} />Today</span>
        </div>
      </div>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="panel">
          <h3>Demo burndown</h3>
          <p className="small muted">Core demo tasks left each day. Dashed: on-track pace to zero by Dec 5. Blue: actual.</p>
          <Burndown states={states} />
        </div>
        <div className="panel">
          <h3>By person</h3>
          <table>
            <thead><tr><th>Who</th><th>Demo</th><th>Stretch</th><th>All</th><th>Overdue</th></tr></thead>
            <tbody>
              {people.map((p) => (
                <tr key={p.person.id}>
                  <td><a href={`/people/${p.person.id}`}>{p.person.id}</a> <span className="small muted">{p.person.name !== p.person.id ? p.person.name : p.person.role}</span></td>
                  <td style={{ minWidth: 90 }}>{p.demo.done}/{p.demo.total}<Bar pct={p.demo.pct} /></td>
                  <td>{p.stretch.total ? `${p.stretch.done}/${p.stretch.total}` : "—"}</td>
                  <td>{p.all.done}/{p.all.total}</td>
                  <td>{p.overdue ? <span className="badge b-over">{p.overdue}</span> : "0"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="small muted" style={{ marginTop: 10 }}>
            Post-demo work: {post.done}/{post.total} done. It is planned through Jan 17 and is not needed for the viva.
          </p>
        </div>
      </div>

      <h2>Late demo tasks</h2>
      <div className="panel">
        {lateDemo.length ? (
          <table><thead><tr><th>ID</th><th>Task</th><th>Owner</th><th>Was due</th></tr></thead><tbody>{lateDemo.map(row)}</tbody></table>
        ) : <p className="muted">None. Everything for the demo is on time.</p>}
      </div>

      <h2>Older overdue work <span className="badge b-post">⏸ post-demo</span></h2>
      <div className="panel">
        {latePost.length ? (
          <table><thead><tr><th>ID</th><th>Task</th><th>Owner</th><th>Was due</th></tr></thead><tbody>{latePost.map(row)}</tbody></table>
        ) : <p className="muted">None.</p>}
      </div>
    </Shell>
  );
}
