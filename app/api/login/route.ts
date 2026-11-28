import { NextResponse } from "next/server";
import { PEOPLE, type PersonId } from "@/lib/data";
import { checkPasscode, logEvent, setSession } from "@/lib/server";

export async function POST(req: Request) {
  const form = await req.formData();
  const name = String(form.get("name") || "") as PersonId;
  const code = String(form.get("code") || "");
  const role = checkPasscode(code);
  if (!role || !PEOPLE.some((p) => p.id === name)) {
    return NextResponse.redirect(new URL("/login?e=1", req.url), 303);
  }
  await setSession({ name, lead: role === "lead" });
  await logEvent(name, "logged in", null, role === "lead" ? "lead" : null).catch(() => {});
  return NextResponse.redirect(new URL("/", req.url), 303);
}
