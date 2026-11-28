import { redirect } from "next/navigation";
import { PEOPLE } from "@/lib/data";
import { getUser, missingEnv } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (await getUser()) redirect("/");
  const { e } = await searchParams;
  const missing = missingEnv();
  const loginBlocked = missing.includes("TEAM_PASSCODE") || missing.includes("LEAD_PASSCODE");
  return (
    <main>
      <div className="login panel stack">
        <div>
          <h1>Origin<span style={{ color: "var(--accent)" }}>Scan</span> Hub</h1>
          <p className="muted">Team only. Pick who you are and enter the team passcode.</p>
        </div>
        {missing.length > 0 && (
          <div className="alert">
            Setup not finished. Set these in the Vercel project&apos;s environment variables, then redeploy:{" "}
            <b>{missing.join(", ")}</b>
          </div>
        )}
        {e && <div className="alert bad">Wrong passcode.</div>}
        <form action="/api/login" method="post" className="stack">
          <label className="stack small">
            Who are you?
            <select name="name" required defaultValue="">
              <option value="" disabled>Choose your role</option>
              {PEOPLE.map((p) => (
                <option key={p.id} value={p.id}>{p.id} · {p.role}{p.name !== p.id ? ` (${p.name})` : ""}</option>
              ))}
            </select>
          </label>
          <label className="stack small">
            Passcode
            <input type="password" name="code" required autoComplete="current-password" />
          </label>
          <button className="primary" type="submit" disabled={loginBlocked}>Enter</button>
        </form>
      </div>
    </main>
  );
}
