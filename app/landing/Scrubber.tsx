"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "./gsap";
import { Ruler } from "./Ruler";

const marks = [
  ["1", "Agree"],
  ["2", "Vault"],
  ["3", "Edit"],
  ["4", "Extras"],
  ["5", "Paid"],
] as const;
const tones = ["bg-clip-teal", "bg-clip-rose", "bg-clip-mango", "bg-clip-teal", "bg-clip-rose"];
const pad = (n: number) => String(n).padStart(2, "0");

// Fixed editor ruler: the playhead follows page scroll, markers jump to chapters.
export function Scrubber() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const head = q("[data-head]");
      const tc = q("[data-timecode]")[0];
      const links = q<HTMLAnchorElement>("a");
      const at = (n: number) => {
        const el = document.getElementById(`ch-${n}`)!;
        const top = (el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el).getBoundingClientRect().top;
        return top + window.scrollY;
      };
      const max = () => document.documentElement.scrollHeight - window.innerHeight;
      const place = () => {
        links.forEach((a, i) => {
          const y = at(i + 1);
          a.dataset.y = String(y);
          a.style.left = `${gsap.utils.clamp(1, 84, (y / max()) * 100)}%`;
        });
      };
      const st = ScrollTrigger.create({
        trigger: document.body,
        start: "top top",
        end: () => `+=${ScrollTrigger.maxScroll(window)}`,
        refreshPriority: -1, // after the chapter pins have added their spacing
        onUpdate: (s) => {
          gsap.set(head, { xPercent: s.progress * 100 });
          // each chapter start is an edit point: its tick turns solid once the playhead has crossed it
          links.forEach((a) => (a.dataset.cut = scrollY + 1 >= Number(a.dataset.y) ? "1" : ""));
          const t = Math.min(s.progress, 0.9999) * 60; // the page is a 60 s cut at 24 fps
          tc.textContent = `00:00:${pad(Math.floor(t))}:${pad(Math.floor((t % 1) * 24))}`;
        },
      });
      ScrollTrigger.addEventListener("refresh", place);
      place();
      return () => {
        st.kill();
        ScrollTrigger.removeEventListener("refresh", place);
      };
    },
    { scope: root },
  );

  const jump = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const y = Number(e.currentTarget.dataset.y);
    if (!y) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div ref={root} className="fixed inset-x-0 top-0 z-40 grid h-7 grid-cols-[1fr_auto] border-b border-line bg-paper">
      <nav aria-label="Chapters" className="relative">
        <Ruler id="tk-scrub" className="absolute bottom-0 left-0" />
        {marks.map(([n, name], i) => (
          <a
            key={n}
            href={`#ch-${i + 1}`}
            onClick={jump}
            style={{ left: `${(i / 5) * 100}%` }}
            className="group absolute top-0 flex h-7 min-w-11 items-center justify-start pl-2.5 font-mono text-label text-ink after:absolute after:inset-x-0 after:-inset-y-2 after:content-[''] focus-visible:outline-2 focus-visible:outline-gold"
          >
            <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-line transition-colors duration-150 group-data-[cut=1]:bg-ink" />
            <span aria-hidden className={`absolute inset-x-0.5 top-0 h-[3px] rounded-b-sm ${tones[i]}`} />
            {n}
            <span className="sr-only md:not-sr-only md:ml-1 md:text-muted">{name}</span>
          </a>
        ))}
        <div data-head aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-full">
          <span className="absolute inset-y-0 left-0 w-px bg-ink" />
          <span className="absolute left-0 top-0 h-2 w-2.5 bg-ink [clip-path:polygon(0_0,100%_0,50%_100%)]" />
        </div>
      </nav>
      <p aria-hidden data-timecode className="border-l border-line px-3 font-mono text-label leading-7 tabular-nums text-ink">
        00:00:00:00
      </p>
    </div>
  );
}
