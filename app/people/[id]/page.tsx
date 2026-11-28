import { notFound } from "next/navigation";
import Shell from "@/app/components/Shell";
import TaskCard from "@/app/components/TaskCard";
import { Bar, ScopeBadge } from "@/app/components/Badges";
import { PEOPLE, TASKS, type Task } from "@/lib/data";
import { getStates, requireUser, type TaskState, type User } from "@/lib/server";
import { done, fmtDate, overdue, tally } from "@/lib/stats";

export const dynamic = "force-dynamic";

function Card({ t, states, user }: { t: Task; states: Map<string, TaskState>; user: User }) {
  const s = states.get(t.id);
  const isDone = done(t, states);
  const canEdit = t.scope !== "history" && (t.owner === user.name || user.lead);
  return (
    <TaskCard
      id={t.id}
      title={t.title}
      what={t.what}
      output={t.output}
      meta={`${t.sprint} · due ${fmtDate(t.due)}${t.doneInRepo ? ` · ${t.doneInRepo}` : ""}`}
      badges={
        <>
          <ScopeBadge t={t} />
          {overdue(t, states) && <span className="badge b-over">Overdue</span>}
          {isDone && t.scope !== "history" && <span className="badge b-done">Done</span>}
        </>
      }
      blockedBy={(t.blockedBy || []).map((id) => {
        const b = TASKS.find((x) => x.id === id);
        return { id, title: b?.title ?? id, done: b ? done(b, states) : false };
      })}
      done={isDone}
      doneBy={s?.done_by ?? null}
      doneAt={s?.done_at ?? null}
      proof={s?.proof_url ?? null}
      locked={!canEdit}
      lockedNote={t.scope !== "history" && !canEdit ? `Only ${t.owner} or the lead can tick this.` : undefined}
    />
  );
}

export default async function Person({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const person = PEOPLE.find((p) => p.id === id.toUpperCase());
  if (!person) notFound();
  const states = await getStates();
  const mine = TASKS.filter((t) => t.owner === person.id);
  const byDue = (a: Task, b: Task) => a.due.localeCompare(b.due);
  const groups: { title: string; note: string; tasks: Task[] }[] = [
    { title: "Demo tasks (due by Dec 5)", note: "Needed for the working demo. Do these first.", tasks: mine.filter((t) => t.scope === "demo").sort(byDue) },
    { title: "Demo stretch", note: "Makes the demo stronger if there is time.", tasks: mine.filter((t) => t.scope === "stretch").sort(byDue) },
    { title: "⏸ Post-demo", note: "Out of scope for the demo. Still part of the full project to Jan 17.", tasks: mine.filter((t) => t.scope === "post-demo").sort(byDue) },
    { title: "Already done", note: "Work that was in the repo before the hub existed.", tasks: mine.filter((t) => t.scope === "history") },
  ];
  const all = tally(mine, states);
  const demo = tally(mine.filter((t) => t.scope === "demo"), states);
  return (
    <Shell user={user}>
      <div className="hero">
        <div>
          <h1>{person.id} · {person.role}</h1>
          <p className="muted">
            {person.name !== person.id ? `${person.name} · ` : ""}Owns: {person.owns}. Writes: {person.writes}.
          </p>
        </div>
      </div>
      <div className="grid g3">
        <div className="panel"><div className="kpi">{demo.done}/{demo.total} <small>demo tasks</small></div><Bar pct={demo.pct} /></div>
        <div className="panel"><div className="kpi">{all.done}/{all.total} <small>all tasks</small></div><Bar pct={all.pct} /></div>
        <div className="panel">
          <div className="kpi">{mine.filter((t) => overdue(t, states)).length} <small>overdue</small></div>
          <p className="small muted">Past the due date and not ticked.</p>
        </div>
      </div>
      {groups.filter((g) => g.tasks.length).map((g) => (
        <section key={g.title}>
          <h2>{g.title}</h2>
          <p className="small muted">{g.note}</p>
          <div className="stack">{g.tasks.map((t) => <Card key={t.id} t={t} states={states} user={user} />)}</div>
        </section>
      ))}
    </Shell>
  );
}
