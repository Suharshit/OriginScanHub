import Link from "next/link";
import { PEOPLE } from "@/lib/data";
import type { User } from "@/lib/server";

export default function Shell({ user, children }: { user: User; children: React.ReactNode }) {
  const me = PEOPLE.find((p) => p.id === user.name);
  return (
    <>
      <header className="top">
        <div className="top-inner">
          <Link href="/" className="brand">Origin<span>Scan</span> Hub</Link>
          <nav className="nav">
            <Link href="/">Project</Link>
            <Link href={`/people/${user.name}`}>My tasks</Link>
            {PEOPLE.map((p) => (
              <Link key={p.id} href={`/people/${p.id}`}>{p.id}</Link>
            ))}
            <Link href="/stats">Stats</Link>
            <Link href="/viva">Viva</Link>
            <Link href="/prs">Pull requests</Link>
            <Link href="/activity">Activity</Link>
          </nav>
          <div className="who">
            <span>{me ? `${me.id} · ${me.name}` : user.name}{user.lead ? " · lead" : ""}</span>
            <form action="/api/logout" method="post"><button type="submit">Log out</button></form>
          </div>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
