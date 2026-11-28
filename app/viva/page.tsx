import Shell from "../components/Shell";
import { PEOPLE } from "@/lib/data";
import { VIVA_INTRO, VIVA_PARTS } from "@/lib/viva";
import { requireUser } from "@/lib/server";

export const dynamic = "force-dynamic";

function Rich({ text }: { text: string }) {
  return <>{text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}</>;
}

export default async function Viva() {
  const user = await requireUser();
  const total = VIVA_PARTS.reduce((s, p) => s + p.minutes, 0);
  const mine = VIVA_PARTS.filter((p) => p.owner === user.name);
  return (
    <Shell user={user}>
      <h1>Viva plan</h1>
      <p className="muted" style={{ maxWidth: 760 }}>{VIVA_INTRO.format}</p>

      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="panel">
          <h3>The story in one breath</h3>
          <p>{VIVA_INTRO.story}</p>
        </div>
        <div className="panel">
          <h3>Rules for everyone</h3>
          <ul className="clean">{VIVA_INTRO.rules.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      </div>

      <h2>Running order · about {total} minutes</h2>
      <div className="panel">
        <table>
          <thead><tr><th>#</th><th>Who</th><th>Topic</th><th>Time</th></tr></thead>
          <tbody>
            {VIVA_PARTS.map((p) => {
              const person = PEOPLE.find((x) => x.id === p.owner)!;
              return (
                <tr key={p.order} style={p.owner === user.name ? { background: "var(--accent-soft)" } : undefined}>
                  <td>{p.order}</td>
                  <td><b>{p.owner}</b> <span className="small muted">{person.name !== person.id ? person.name : person.role}</span></td>
                  <td><a href={`#part-${p.order}`}>{p.topic}</a><div className="small muted">{p.oneLine}</div></td>
                  <td>{p.minutes} min</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {mine.length > 0 && (
          <p className="small" style={{ marginTop: 10 }}>
            Your part{mine.length > 1 ? "s" : ""}: {mine.map((p) => <a key={p.order} href={`#part-${p.order}`} style={{ marginRight: 8 }}>#{p.order} {p.topic}</a>)}
          </p>
        )}
      </div>

      {VIVA_PARTS.map((p) => {
        const person = PEOPLE.find((x) => x.id === p.owner)!;
        return (
          <section key={p.order} id={`part-${p.order}`}>
            <h2>
              {p.order}. {p.topic}{" "}
              <span className="badge b-demo">{p.owner} · {person.name !== person.id ? person.name : person.role}</span>{" "}
              <span className="badge b-plain">{p.minutes} min</span>
            </h2>
            <div className="grid g2">
              <div className="panel">
                <h3>What to say</h3>
                <ol className="clean">{p.points.map((x) => <li key={x}><Rich text={x} /></li>)}</ol>
              </div>
              <div className="stack">
                <div className="panel">
                  <h3>What to show</h3>
                  <ul className="clean">{p.show.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
                </div>
                <div className="panel">
                  <h3>Numbers to quote</h3>
                  <ul className="clean">{p.numbers.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
                </div>
              </div>
            </div>
            <div className="panel" style={{ marginTop: 14 }}>
              <h3>Likely questions</h3>
              <div className="stack">
                {p.questions.map((qa) => (
                  <div key={qa.q}>
                    <p style={{ margin: 0 }}><b>Q:</b> {qa.q}</p>
                    <p className="muted" style={{ margin: 0 }}><b>A:</b> <Rich text={qa.a} /></p>
                  </div>
                ))}
              </div>
              <p className="alert small" style={{ marginTop: 12 }}><b>If asked what isn&apos;t done:</b> {p.ifAskedAboutGaps}</p>
            </div>
          </section>
        );
      })}
    </Shell>
  );
}
