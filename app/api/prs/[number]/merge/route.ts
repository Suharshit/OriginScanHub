import { NextResponse } from "next/server";
import { canMerge, getPull, getUser, logEvent, mergePull, setTaskState } from "@/lib/server";

export async function POST(req: Request, ctx: { params: Promise<{ number: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url), 303);
  const { number } = await ctx.params;
  const back = (msg: string) => NextResponse.redirect(new URL(`/prs?m=${encodeURIComponent(msg)}`, req.url), 303);
  if (!user.lead) return back("Only the lead passcode can merge.");
  try {
    const pr = await getPull(Number(number));
    if (!pr) return back(`PR #${number} is not open.`);
    const check = canMerge(pr);
    if (!check.ok) return back(`Not merged: ${check.reason}.`);
    await mergePull(pr);
    await logEvent(user.name, "merged PR", null, `#${pr.number} ${pr.title}`);
    for (const id of pr.taskIds) await setTaskState(user.name, id, { done: true, proof_url: pr.url });
    return back(`Merged #${pr.number}.${pr.taskIds.length ? ` Ticked ${pr.taskIds.join(", ")}.` : ""}`);
  } catch (e) {
    return back(`Merge failed: ${(e as Error).message}`);
  }
}
