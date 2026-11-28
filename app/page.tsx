import Link from "next/link";
import Shell from "./components/Shell";
import { Bar } from "./components/Badges";
import { CONTEXT, DEMO_DATE, TASKS, VIVA_START } from "@/lib/data";
import { getStates, requireUser } from "@/lib/server";
import { daysBetween, fmtDate, perPerson, tally, todayISO } from "@/lib/stats";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await requireUser();
  const states = await getStates();
  const today = todayISO();
  const people = perPerson(states);
  const demo = tally(TASKS.filter((t) => t.scope === "demo"), states);
  return (
    <Shell user={user}>
      <div className="hero">
        <div>
          <h1>OriginScan</h1>
          <p className="muted" style={{ maxWidth: 640 }}>{CONTEXT.oneLiner}</p>
        </div>
        <div className="countdown">
          <div className="cd"><b>{Math.max(0, daysBetween(today, DEMO_DATE))}</b><span>days to demo · {fmtDate(DEMO_DATE)}</span></div>
          <div className="cd"><b>{Math.max(0, daysBetween(today, VIVA_START))}</b><span>days to viva week</span></div>
          <div className="cd"><b>{demo.pct}%</b><span>demo tasks done</span></div>
        </div>
      </div>

      <h2>The team</h2>
      <div className="grid g5">
        {people.map(({ person, demo: d, overdue }) => (
          <Link key={person.id} href={`/people/${person.id}`} className="panel" style={{ color: "inherit", textDecoration: "none" }}>
            <h3>{person.id} · {person.name}</h3>
            <p className="small muted">{person.role}</p>
            <p className="small">
              Demo tasks: <b>{d.done}/{d.total}</b>
              {overdue ? <span className="badge b-over" style={{ marginLeft: 6 }}>{overdue} overdue</span> : null}
            </p>
            <Bar pct={d.pct} />
          </Link>
        ))}
      </div>

      <h2>What the Dec 5 demo shows</h2>
      <div className="panel"><ol className="clean">{CONTEXT.demo.map((d) => <li key={d}>{d}</li>)}</ol></div>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="panel">
          <h3>Research questions</h3>
          <ul className="clean">{CONTEXT.rqs.map((r) => <li key={r.id}><b>{r.id}</b> {r.text}</li>)}</ul>
        </div>
        <div className="panel">
          <h3>Context levels</h3>
          <table>
            <thead><tr><th>Level</th><th>Contents</th><th>Cap</th></tr></thead>
            <tbody>{CONTEXT.levels.map((l) => <tr key={l.id}><td><b>{l.id}</b></td><td>{l.text}</td><td>{l.cap}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="panel">
          <h3>How the study works</h3>
          <ol className="clean">{CONTEXT.pipeline.map((s) => <li key={s}>{s}</li>)}</ol>
        </div>
        <div className="panel">
          <h3>Decisions already made</h3>
          <ul className="clean">{CONTEXT.decisions.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <div className="panel">
          <h3>Team rules</h3>
          <ul className="clean">{CONTEXT.rules.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <div className="panel">
          <h3>Links</h3>
          <ul className="clean">{CONTEXT.links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>)}</ul>
          <p className="small muted" style={{ marginTop: 10 }}>The repo is private: ask Suharshit for collaborator access if a link shows 404.</p>
        </div>
      </div>
    </Shell>
  );
}
