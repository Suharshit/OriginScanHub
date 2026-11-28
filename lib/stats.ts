import { PEOPLE, TASKS, type PersonId, type Task } from "./data";
import type { TaskState } from "./server";

export const DAY = 86_400_000;
export const toDay = (iso: string) => Date.parse(iso.slice(0, 10) + "T00:00:00Z");

export function todayISO(): string {
  // Team is in India; use IST for "today".
  const now = new Date(Date.now() + 5.5 * 3600_000);
  return now.toISOString().slice(0, 10);
}

export function fmtDate(iso: string): string {
  const d = new Date(toDay(iso));
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

export function daysBetween(a: string, b: string): number {
  return Math.round((toDay(b) - toDay(a)) / DAY);
}

export function done(t: Task, states: Map<string, TaskState>): boolean {
  return t.scope === "history" || (states.get(t.id)?.done ?? false);
}

export function overdue(t: Task, states: Map<string, TaskState>, today = todayISO()): boolean {
  return !done(t, states) && t.due < today;
}

export interface Tally {
  total: number;
  done: number;
  pct: number;
}

export function tally(tasks: Task[], states: Map<string, TaskState>): Tally {
  const total = tasks.length;
  const d = tasks.filter((t) => done(t, states)).length;
  return { total, done: d, pct: total ? Math.round((100 * d) / total) : 0 };
}

export const demoTasks = (owner?: PersonId) =>
  TASKS.filter((t) => (t.scope === "demo" || t.scope === "stretch") && (!owner || t.owner === owner));

export function perPerson(states: Map<string, TaskState>) {
  return PEOPLE.map((p) => {
    const mine = TASKS.filter((t) => t.owner === p.id);
    return {
      person: p,
      all: tally(mine, states),
      demo: tally(mine.filter((t) => t.scope === "demo"), states),
      stretch: tally(mine.filter((t) => t.scope === "stretch"), states),
      overdue: mine.filter((t) => overdue(t, states)).length,
    };
  });
}

/** Remaining core demo tasks per day: ideal line vs actual (from done_at). */
export function burndown(states: Map<string, TaskState>, start: string, end: string) {
  const core = TASKS.filter((t) => t.scope === "demo");
  const n = core.length;
  const days = daysBetween(start, end);
  const today = todayISO();
  const points: { date: string; ideal: number; actual: number | null }[] = [];
  for (let i = 0; i <= days; i++) {
    const date = new Date(toDay(start) + i * DAY).toISOString().slice(0, 10);
    const ideal = Math.max(0, n - (n * i) / Math.max(1, days));
    let actual: number | null = null;
    if (date <= today) {
      const doneBy = core.filter((t) => {
        const s = states.get(t.id);
        return s?.done && s.done_at && s.done_at.slice(0, 10) <= date;
      }).length;
      actual = n - doneBy;
    }
    points.push({ date, ideal, actual });
  }
  return { total: n, points };
}
