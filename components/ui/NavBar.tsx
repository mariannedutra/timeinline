"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ease, FULL } from "@/lib/motion";
import { homeEditor } from "@/lib/home.example";
import { Avatar } from "./Avatar";
import { Icon, type IconName } from "./Icon";
import { Logo } from "./Logo";
import { NetworkTag } from "./NetworkTag";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/home", label: "Home", icon: "home" },
  { href: "/clients", label: "Clients", icon: "clients" },
  { href: "/jobs", label: "Jobs", icon: "jobs" },
  { href: "/wallet", label: "Wallet", icon: "wallet" },
];

const isHere = (path: string, href: string) => path === href || path.startsWith(`${href}/`);
const account = `${homeEditor.name}, ${homeEditor.handle}`;

export function NavBar() {
  const path = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // o ícone da aba ativa dá um pulo quando a aba muda (não na carga)
  useGSAP(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        gsap.fromTo("[aria-current] svg", { scale: 0.7, y: 3 }, { scale: 1, y: 0, duration: 0.5, ease: ease.snap, clearProps: "transform" });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [path] },
  );

  const link = (cls: string, activeCls: string, idleCls: string) =>
    items.map((l) => {
      const here = isHere(path, l.href);
      return (
        <li key={l.href} className="min-w-0">
          <Link href={l.href} aria-current={here ? "page" : undefined} className={`${cls} ${here ? activeCls : idleCls}`}>
            <Icon name={l.icon} className="size-5 shrink-0" />
            {l.label}
          </Link>
        </li>
      );
    });

  return (
    <div ref={root}>
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-4 px-5 py-2 md:px-8">
          <Link href="/home" aria-label="Timeinline home" className="inline-flex min-h-11 items-center">
            <Logo className="h-6 w-auto" />
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {link(
                "inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-body font-medium motion-safe:transition motion-safe:duration-150",
                "border-ink text-ink",
                "border-transparent text-muted hover:text-ink",
              )}
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline">
              <NetworkTag network="devnet" />
            </span>
            <Avatar initials={homeEditor.initials} label={account} />
          </div>
        </div>
      </header>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid grid-cols-4">
          {link(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-label",
            "text-ink",
            "text-muted",
          )}
        </ul>
      </nav>
    </div>
  );
}
