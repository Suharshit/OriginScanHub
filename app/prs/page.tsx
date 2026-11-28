import Shell from "../components/Shell";
import { TASKS } from "@/lib/data";
import { GITHUB_REPO, canMerge, listMergedPulls, listPulls, requireUser, type MergedPull, type PullInfo } from "@/lib/server";

export const dynamic = "force-dynamic";

function ChecksBadge({ p }: { p: PullInfo }) {
  const map = {
    success: ["b-done", "CI passed"],
    failure: ["b-over", "CI failed"],
    pending: ["b-stretch", "CI running"],
    none: ["b-plain", "No CI yet"],
  } as const;
  const [cls, label] = map[p.checksState];
  return <span className={`badge ${cls}`}>{label}</span>;
}

export default async function Prs({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const user = await requireUser();
  const { m } = await searchParams;
  let pulls: PullInfo[] = [];
  let merged: MergedPull[] = [];
  let error = "";
  try {
    [pulls, merged] = await Promise.all([listPulls(), listMergedPulls()]);
  } catch (e) {
    error = (e as Error).message;
  }
  return (
    <Shell user={user}>
      <h1>Pull requests</h1>
      <p className="muted">
        Open PRs on <a href={`https://github.com/${GITHUB_REPO}/pulls`} target="_blank" rel="noreferrer">{GITHUB_REPO}</a>.
        Put a task ID such as <code>P5-03</code> in the title: merging here ticks that task.
        {user.lead ? " You can merge when CI is green and there are no conflicts (squash merge)." : " Only the lead can merge."}
      </p>
      {m && <div className="alert" style={{ marginTop: 12 }}>{m}</div>}
      {error && <div className="alert bad" style={{ marginTop: 12 }}>Could not load PRs: {error}</div>}
      {!error && pulls.length === 0 && <div className="panel" style={{ marginTop: 14 }}><p className="muted">No open pull requests.</p></div>}
      <div className="stack" style={{ marginTop: 14 }}>
        {pulls.map((p) => {
          const verdict = canMerge(p);
          return (
            <div key={p.number} className="panel">
              <div className="t-head">
                <span className="t-id">#{p.number}</span>
                <a className="t-title" href={p.url} target="_blank" rel="noreferrer">{p.title}</a>
                <ChecksBadge p={p} />
                {p.draft && <span className="badge b-plain">Draft</span>}
                {p.mergeable === false && <span className="badge b-over">Conflicts</span>}
                {p.approvals > 0 && <span className="badge b-done">{p.approvals} approval{p.approvals > 1 ? "s" : ""}</span>}
              </div>
              <p className="t-meta">
                {p.author} · <code>{p.branch}</code> · {p.changedFiles} files, +{p.additions} −{p.deletions} · opened{" "}
                {new Date(p.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
              </p>
              {p.checks.length > 0 && (
                <p className="small">
                  {p.checks.map((c) => (
                    <span key={c.name} style={{ marginRight: 12 }}>
                      {c.status !== "completed" ? "⏳" : c.conclusion === "success" ? "✅" : c.conclusion === "skipped" ? "⏭" : "❌"} {c.name}
                    </span>
                  ))}
                </p>
              )}
              <p className="small">
                Tasks:{" "}
                {p.taskIds.length
                  ? p.taskIds.map((id) => {
                      const t = TASKS.find((x) => x.id === id)!;
                      return <a key={id} href={`/people/${t.owner}#${id}`} style={{ marginRight: 8 }}>{id} {t.title}</a>;
                    })
                  : <span className="muted">none linked (add a task ID to the title)</span>}
              </p>
              <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 8 }}>
                {user.lead && (
                  <form action={`/api/prs/${p.number}/merge`} method="post">
                    <button className="good" type="submit" disabled={!verdict.ok}>Squash and merge</button>
                  </form>
                )}
                <span className={`small ${verdict.ok ? "" : "muted"}`}>{verdict.reason}</span>
              </div>
            </div>
          );
        })}
      </div>

      {merged.length > 0 && (
        <>
          <h2>Recently merged</h2>
          <div className="panel">
            <table>
              <thead><tr><th>PR</th><th>Title</th><th>Author</th><th>Merged</th><th>Tasks</th></tr></thead>
              <tbody>
                {merged.map((p) => (
                  <tr key={p.number}>
                    <td><a href={p.url} target="_blank" rel="noreferrer">#{p.number}</a></td>
                    <td>{p.title}</td>
                    <td className="small">{p.author}</td>
                    <td className="small">{new Date(p.mergedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td>
                    <td className="small">{p.taskIds.join(", ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Shell>
  );
}
