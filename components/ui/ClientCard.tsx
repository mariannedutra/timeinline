import Link from "next/link";
import type { HomeClient } from "@/lib/home.example";
import { Avatar } from "./Avatar";

const since = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** Cartão de cliente. Com `href` vira link (lista); sem, é só cabeçalho (painel da proposta). */
export function ClientCard({ client: c, href }: { client: HomeClient; href?: string }) {
  const body = (
    <>
      <Avatar initials={c.initials} className="size-11" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{c.name}</span>
        <span className="block truncate font-mono text-label text-muted">{c.handle}</span>
        <span className="mt-1 block text-small text-muted">
          {c.jobsCount} {c.jobsCount === 1 ? "job" : "jobs"} ·{" "}
          {c.paidJobs ? `pays on time ${c.onTime} of ${c.paidJobs}` : "no payments yet"} · usually {c.token} · since {since(c.since)}
        </span>
      </span>
    </>
  );
  const cls = "flex min-w-0 items-start gap-3 rounded-lg border border-line bg-surface p-4";
  return href ? (
    <Link href={href} className={`${cls} motion-safe:transition motion-safe:duration-150 hover:-translate-y-0.5`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
