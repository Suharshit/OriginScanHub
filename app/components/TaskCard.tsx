"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export interface TaskCardProps {
  id: string;
  title: string;
  what: string;
  output: string;
  meta: string;
  badges: React.ReactNode;
  blockedBy: { id: string; title: string; done: boolean }[];
  done: boolean;
  doneBy: string | null;
  doneAt: string | null;
  proof: string | null;
  locked?: boolean;
  lockedNote?: string;
}

function Rich({ text }: { text: string }) {
  return <>{text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}</>;
}

export default function TaskCard(p: TaskCardProps) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [proof, setProof] = useState(p.proof ?? "");
  const [err, setErr] = useState("");

  async function save(body: Record<string, unknown>) {
    setErr("");
    const res = await fetch(`/api/tasks/${p.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) setErr((await res.json().catch(() => ({}))).error || "Could not save");
    start(() => router.refresh());
  }

  return (
    <div className={`task${p.done ? " is-done" : ""}`} id={p.id}>
      <input
        type="checkbox"
        checked={p.done}
        disabled={pending || p.locked}
        onChange={(e) => save({ done: e.target.checked, proof_url: proof || null })}
        aria-label={`Mark ${p.id} done`}
      />
      <div>
        <div className="t-head">
          <span className="t-id">{p.id}</span>
          <span className="t-title">{p.title}</span>
          {p.badges}
        </div>
        <div className="t-meta">{p.meta}</div>
        <p className="t-sec"><b>What to do</b><Rich text={p.what} /></p>
        <p className="t-sec"><b>Output looks like</b><Rich text={p.output} /></p>
        {p.blockedBy.length > 0 && (
          <p className="t-sec">
            <b>Needs first</b>
            {p.blockedBy.map((b, i) => (
              <span key={b.id}>
                {i > 0 && ", "}
                <a href={`/people/${b.id.slice(0, 2)}#${b.id}`}>{b.id}</a>
                {b.done ? " ✓" : ""}
              </span>
            ))}
          </p>
        )}
        {p.done && p.doneBy && (
          <p className="t-sec small muted">
            Ticked by {p.doneBy}{p.doneAt ? ` on ${new Date(p.doneAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}` : ""}
          </p>
        )}
        {p.locked && p.lockedNote && (
          <p className="t-sec small muted">
            🔒 {p.lockedNote}
            {p.proof && <> · <a href={p.proof} target="_blank" rel="noreferrer">proof link</a></>}
          </p>
        )}
        {!p.locked && (
          <div className="t-proof">
            <input
              type="url"
              placeholder="Link to the proof: PR, Overleaf, file…"
              value={proof}
              onChange={(e) => setProof(e.target.value)}
            />
            <button type="button" disabled={pending || proof === (p.proof ?? "")} onClick={() => save({ proof_url: proof || null })}>
              Save link
            </button>
            {p.proof && <a className="btn" href={p.proof} target="_blank" rel="noreferrer">Open</a>}
          </div>
        )}
        {err && <p className="alert bad small" style={{ marginTop: 8 }}>{err}</p>}
      </div>
    </div>
  );
}
