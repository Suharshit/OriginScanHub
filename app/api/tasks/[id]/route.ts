import { NextResponse } from "next/server";
import { TASKS } from "@/lib/data";
import { getUser, setTaskState } from "@/lib/server";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Log in again" }, { status: 401 });
  const { id } = await ctx.params;
  const task = TASKS.find((t) => t.id === id);
  if (!task || task.scope === "history") return NextResponse.json({ error: "Unknown task" }, { status: 404 });
  if (task.owner !== user.name && !user.lead) {
    return NextResponse.json({ error: `Only ${task.owner} or the lead can change this task.` }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const patch: { done?: boolean; proof_url?: string | null } = {};
  if (typeof body.done === "boolean") patch.done = body.done;
  if ("proof_url" in body) {
    const url = body.proof_url ? String(body.proof_url).trim() : null;
    if (url && !/^https?:\/\//i.test(url)) return NextResponse.json({ error: "Link must start with http:// or https://" }, { status: 400 });
    patch.proof_url = url ? url.slice(0, 500) : null;
  }
  try {
    await setTaskState(user.name, id, patch);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
