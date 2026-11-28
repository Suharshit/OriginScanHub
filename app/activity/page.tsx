import Shell from "../components/Shell";
import { TASKS } from "@/lib/data";
import { getEvents, requireUser } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function Activity() {
  const user = await requireUser();
  const events = await getEvents(300);
  return (
    <Shell user={user}>
      <h1>Activity</h1>
      <p className="muted">Every tick, untick, link and merge, newest first.</p>
      <div className="panel" style={{ marginTop: 14 }}>
        {events.length === 0 ? (
          <p className="muted">Nothing yet.</p>
        ) : (
          <table>
            <thead><tr><th>When (IST)</th><th>Who</th><th>What</th><th>Task</th><th>Detail</th></tr></thead>
            <tbody>
              {events.map((e) => {
                const t = TASKS.find((x) => x.id === e.task_id);
                return (
                  <tr key={e.id}>
                    <td className="small">{new Date(e.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</td>
                    <td>{e.actor}</td>
                    <td>{e.action}</td>
                    <td>{t ? <><a href={`/people/${t.owner}#${t.id}`}>{t.id}</a> <span className="small muted">{t.title}</span></> : ""}</td>
                    <td className="small">{e.detail?.startsWith("http") ? <a href={e.detail} target="_blank" rel="noreferrer">link</a> : e.detail}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </Shell>
  );
}
