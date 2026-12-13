"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";

const links = [
  { href: "/home", label: "Home" },
  { href: "/proposal", label: "New proposal" },
];

export function AppHeader() {
  const path = usePathname();
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-4 px-5 py-2 md:px-8">
        <Link href="/home" aria-label="Timeinline home" className="inline-flex min-h-11 items-center">
          <Logo className="h-6 w-auto" />
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-1">
            {links.map((l) => {
              const here = path === l.href || path.startsWith(`${l.href}/`);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={here ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center border-b-2 px-3 text-body font-medium transition duration-150 ${here ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
