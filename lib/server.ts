import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { PEOPLE, REPO, TASKS, type PersonId } from "./data";

// ---------------------------------------------------------------- env

export const SUPABASE_URL = process.env.SUPABASE_URL || "https://pveabspuwrplaacwcyko.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_KEY || "";
const TEAM_PASSCODE = process.env.TEAM_PASSCODE || "";
const LEAD_PASSCODE = process.env.LEAD_PASSCODE || "";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";
export const GITHUB_REPO = process.env.GITHUB_REPO || REPO;

export function missingEnv(): string[] {
  const out: string[] = [];
  if (!SUPABASE_KEY) out.push("SUPABASE_KEY");
  if (!TEAM_PASSCODE) out.push("TEAM_PASSCODE");
  if (!LEAD_PASSCODE) out.push("LEAD_PASSCODE");
  if (!GITHUB_TOKEN) out.push("GITHUB_TOKEN");
  return out;
}

// ---------------------------------------------------------------- session

export interface User {
  name: PersonId;
  lead: boolean;
}

const COOKIE = "hub_session";

function secret(): Buffer {
  return createHash("sha256").update(`${TEAM_PASSCODE}|${LEAD_PASSCODE}|originscan-hub`).digest();
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPasscode(code: string): "lead" | "team" | null {
  if (LEAD_PASSCODE && safeEqual(code, LEAD_PASSCODE)) return "lead";
  if (TEAM_PASSCODE && safeEqual(code, TEAM_PASSCODE)) return "team";
  return null;
}

export async function setSession(user: User) {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  const jar = await cookies();
  jar.set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

export async function getUser(): Promise<User | null> {
  if (!TEAM_PASSCODE || !LEAD_PASSCODE) return null;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return null;
  try {
    const u = JSON.parse(Buffer.from(payload, "base64url").toString()) as User;
    if (!PEOPLE.some((p) => p.id === u.name)) return null;
    return u;
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<User> {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}

// ---------------------------------------------------------------- database (Supabase REST)

export interface TaskState {
  task_id: string;
  done: boolean;
  done_by: string | null;
  done_at: string | null;
  proof_url: string | null;
  note: string | null;
}

export interface HubEvent {
  id: number;
  at: string;
  actor: string;
  action: string;
  task_id: string | null;
  detail: string | null;
}

async function rest(path: string, init: RequestInit = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Database error ${res.status}: ${await res.text()}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export async function getStates(): Promise<Map<string, TaskState>> {
  const map = new Map<string, TaskState>();
  if (!SUPABASE_KEY) return map;
  const rows = (await rest("task_state?select=*")) as TaskState[];
  for (const r of rows) map.set(r.task_id, r);
  return map;
}

export async function getEvents(limit = 200): Promise<HubEvent[]> {
  if (!SUPABASE_KEY) return [];
  return (await rest(`events?select=*&order=at.desc&limit=${limit}`)) as HubEvent[];
}

export async function logEvent(actor: string, action: string, task_id: string | null, detail: string | null) {
  await rest("events", { method: "POST", body: JSON.stringify({ actor, action, task_id, detail }) });
}

export async function setTaskState(
  actor: string,
  taskId: string,
  patch: { done?: boolean; proof_url?: string | null; note?: string | null },
) {
  const current = (await getStates()).get(taskId);
  const done = patch.done ?? current?.done ?? false;
  const row = {
    task_id: taskId,
    done,
    done_by: done ? (patch.done === undefined ? current?.done_by ?? actor : actor) : null,
    done_at: done ? (patch.done === undefined ? current?.done_at ?? new Date().toISOString() : new Date().toISOString()) : null,
    proof_url: patch.proof_url !== undefined ? patch.proof_url : current?.proof_url ?? null,
    note: patch.note !== undefined ? patch.note : current?.note ?? null,
    updated_at: new Date().toISOString(),
  };
  await rest("task_state?on_conflict=task_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(row),
  });
  if (patch.done !== undefined && patch.done !== (current?.done ?? false)) {
    await logEvent(actor, patch.done ? "ticked" : "unticked", taskId, row.proof_url);
  } else if (patch.proof_url !== undefined || patch.note !== undefined) {
    await logEvent(actor, "updated", taskId, row.proof_url || row.note);
  }
}

export function isTaskDone(id: string, states: Map<string, TaskState>): boolean {
  const t = TASKS.find((x) => x.id === id);
  if (t?.scope === "history") return true;
  return states.get(id)?.done ?? false;
}

// ---------------------------------------------------------------- GitHub

export interface PullInfo {
  number: number;
  title: string;
  url: string;
  author: string;
  branch: string;
  draft: boolean;
  createdAt: string;
  additions: number;
  deletions: number;
  changedFiles: number;
  mergeable: boolean | null;
  mergeableState: string;
  checks: { name: string; status: string; conclusion: string | null }[];
  checksState: "success" | "failure" | "pending" | "none";
  approvals: number;
  taskIds: string[];
}

async function gh(path: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "originscan-hub",
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(body?.message || `GitHub error ${res.status}`);
  return body;
}

export function taskIdsIn(text: string): string[] {
  const ids = new Set<string>();
  for (const m of text.toUpperCase().matchAll(/\bP[1-5]-\d{2}\b/g)) ids.add(m[0]);
  return [...ids].filter((id) => TASKS.some((t) => t.id === id));
}

// Fine-grained tokens can't get the Checks permission, so read GitHub Actions
// workflow runs (Actions: read). Fall back to check runs if that is allowed instead.
async function ciRuns(sha: string): Promise<{ check_runs: { name: string; status: string; conclusion: string | null }[] }> {
  try {
    const body = await gh(`/repos/${GITHUB_REPO}/actions/runs?head_sha=${sha}&per_page=50`);
    const latest = new Map<string, { name: string; status: string; conclusion: string | null }>();
    for (const r of body.workflow_runs || []) {
      const name = r.name || r.path || "workflow";
      if (!latest.has(name)) latest.set(name, { name, status: r.status, conclusion: r.conclusion });
    }
    if (latest.size) return { check_runs: [...latest.values()] };
  } catch {
    // no Actions permission: try check runs below
  }
  return gh(`/repos/${GITHUB_REPO}/commits/${sha}/check-runs?per_page=50`).catch(() => ({ check_runs: [] }));
}

export async function listPulls(): Promise<PullInfo[]> {
  if (!GITHUB_TOKEN) throw new Error("GITHUB_TOKEN is not set in Vercel yet.");
  const pulls = (await gh(`/repos/${GITHUB_REPO}/pulls?state=open&per_page=30`)) as any[];
  return Promise.all(
    pulls.map(async (p) => {
      const [detail, runs, reviews] = await Promise.all([
        gh(`/repos/${GITHUB_REPO}/pulls/${p.number}`),
        ciRuns(p.head.sha),
        gh(`/repos/${GITHUB_REPO}/pulls/${p.number}/reviews`).catch(() => []),
      ]);
      const checks = (runs.check_runs || []).map((c: any) => ({ name: c.name, status: c.status, conclusion: c.conclusion }));
      let checksState: PullInfo["checksState"] = "none";
      if (checks.length) {
        if (checks.some((c: any) => c.status !== "completed")) checksState = "pending";
        else if (checks.every((c: any) => ["success", "skipped", "neutral"].includes(c.conclusion))) checksState = "success";
        else checksState = "failure";
      }
      return {
        number: p.number,
        title: p.title,
        url: p.html_url,
        author: p.user?.login ?? "?",
        branch: p.head.ref,
        draft: p.draft,
        createdAt: p.created_at,
        additions: detail.additions,
        deletions: detail.deletions,
        changedFiles: detail.changed_files,
        mergeable: detail.mergeable,
        mergeableState: detail.mergeable_state,
        checks,
        checksState,
        approvals: (reviews as any[]).filter((r) => r.state === "APPROVED").length,
        taskIds: taskIdsIn(`${p.title}\n${p.body ?? ""}`),
      } satisfies PullInfo;
    }),
  );
}

export interface MergedPull {
  number: number;
  title: string;
  url: string;
  author: string;
  mergedAt: string;
  taskIds: string[];
}

export async function listMergedPulls(limit = 15): Promise<MergedPull[]> {
  if (!GITHUB_TOKEN) return [];
  const pulls = (await gh(`/repos/${GITHUB_REPO}/pulls?state=closed&sort=updated&direction=desc&per_page=50`)) as any[];
  return pulls
    .filter((p) => p.merged_at)
    .sort((a, b) => b.merged_at.localeCompare(a.merged_at))
    .slice(0, limit)
    .map((p) => ({
      number: p.number,
      title: p.title,
      url: p.html_url,
      author: p.user?.login ?? "?",
      mergedAt: p.merged_at,
      taskIds: taskIdsIn(`${p.title}\n${p.body ?? ""}`),
    }));
}

export async function getPull(number: number): Promise<PullInfo | undefined> {
  return (await listPulls()).find((p) => p.number === number);
}

export function canMerge(p: PullInfo): { ok: boolean; reason: string } {
  if (p.draft) return { ok: false, reason: "Draft PR" };
  if (p.checksState === "pending") return { ok: false, reason: "CI still running" };
  if (p.checksState === "failure") return { ok: false, reason: "CI failed" };
  if (p.checksState === "none") return { ok: false, reason: "No CI results yet" };
  if (p.mergeable === false) return { ok: false, reason: "Has merge conflicts" };
  if (p.mergeable === null) return { ok: false, reason: "GitHub is still computing mergeability, refresh" };
  return { ok: true, reason: "CI green, no conflicts" };
}

export async function mergePull(p: PullInfo) {
  return gh(`/repos/${GITHUB_REPO}/pulls/${p.number}/merge`, {
    method: "PUT",
    body: JSON.stringify({ merge_method: "squash", commit_title: `${p.title} (#${p.number})` }),
  });
}
