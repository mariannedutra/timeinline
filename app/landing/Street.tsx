import type { ReactElement } from "react";
import { gsap, ScrollTrigger } from "./gsap";

// "New York street at night" backdrop behind each chapter. Pure decoration: aria-hidden, never takes pointer events.
// Static markup is the finished look (reduced motion); streetMotion() only adds drift and the steam loop.

const line = "fill-none stroke-muted stroke-2 [stroke-linecap:round] [stroke-linejoin:round]";

const FIRE = (
  <svg viewBox="0 0 110 180" className="h-full w-auto">
    <path
      className={line}
      d="M4 40H106M4 110H106M4 20H106M4 20V40M106 20V40M4 90H106M4 90V110M106 90V110M30 20V40M55 20V40M80 20V40M30 90V110M55 90V110M80 90V110M90 40V90M98 40V90M90 52H98M90 64H98M90 76H98M20 110L60 170M32 110L72 170M36 134H48M46 149H58M56 164H68"
    />
  </svg>
);
const HYDRANT = (
  <svg viewBox="0 0 40 56" className="h-full w-auto">
    <path className={line} d="M12 54V22H28V54M8 54H32M10 22A10 10 0 0 1 30 22M20 8V4M6 28H12V36H6ZM28 28H34V36H28Z" />
  </svg>
);
const MANHOLE = (
  <svg viewBox="0 0 120 60" className="h-full w-auto">
    <g className={line}>
      <ellipse cx="60" cy="50" rx="48" ry="8" />
      <ellipse cx="60" cy="50" rx="34" ry="5" />
      <path data-steam opacity=".5" d="M48 42C42 34 54 30 48 20" />
      <path data-steam opacity=".5" d="M60 40C54 31 66 27 60 14" />
      <path data-steam opacity=".5" d="M72 42C66 34 78 30 72 22" />
    </g>
  </svg>
);
const CONE = (
  <svg viewBox="0 0 40 56" className="h-full w-auto">
    <path className="fill-clip-mango stroke-muted stroke-2 [stroke-linejoin:round]" d="M20 4L34 48H6ZM2 48H38V54H2Z" />
    <path className="fill-cream" d="M14 30H26L28 38H12Z" />
  </svg>
);
const SIGN = (
  <svg viewBox="0 0 110 120" className="h-full w-auto">
    <path className={line} d="M55 36V118" />
    <rect x="2" y="6" width="106" height="30" rx="3" className="fill-clip-teal stroke-muted stroke-2" />
    <text x="55" y="26" textAnchor="middle" fontSize="12" className="fill-on-clip font-mono uppercase">
      Long Tail Av
    </text>
  </svg>
);

type Side = "l" | "r";
type Item = [ReactElement, Side, string]; // element, side, height class
// One set per chapter. `gutter` props only exist in the empty side margins of wide screens (>= 1400px), `band` is
// the bottom edge strip that sits inside the chapter's bottom padding. Props on the right avoid chapters 3 and 5 gutters (the dragged window).
const SETS: { lamp: Side; gutter: Item; band: Item }[] = [
  { lamp: "l", gutter: [FIRE, "r", "h-52"], band: [HYDRANT, "r", ""] },
  { lamp: "r", gutter: [SIGN, "l", "h-36"], band: [MANHOLE, "l", ""] },
  { lamp: "l", gutter: [HYDRANT, "l", "h-24"], band: [CONE, "r", ""] },
  { lamp: "r", gutter: [FIRE, "l", "h-52"], band: [MANHOLE, "r", ""] },
  { lamp: "l", gutter: [CONE, "l", "h-24"], band: [HYDRANT, "r", ""] },
];


export function Street({ n }: { n: number }) {
  const { lamp, gutter, band } = SETS[n - 1];
  return (
    <div aria-hidden data-street className="pointer-events-none absolute inset-0 overflow-hidden">
      <div data-par="4" className="street-fade absolute -inset-y-[8%] inset-x-0">
        <div className="street-wall absolute inset-0" />
      </div>
      <div data-par="8" className="absolute -inset-y-[10%] inset-x-0">
        <div className={`street-lamp absolute inset-0 street-lamp-${lamp}`} />
        <div className={`absolute inset-y-0 hidden w-7 md:block ${lamp === "l" ? "left-1" : "right-1"}`}>
          <span className={`absolute inset-y-[18%] w-0.5 bg-muted opacity-40 ${lamp === "l" ? "left-0" : "right-0"}`} />
          <svg viewBox="0 0 28 16" className={`absolute top-[18%] h-4 w-7 -translate-y-1/2 ${lamp === "r" ? "-scale-x-100" : ""}`}>
            <path className={`${line} opacity-50`} d="M1 14V6C1 3 5 2 12 2H20" />
            <path className="fill-lamp" d="M18 2H27L25 6H20Z" />
          </svg>
        </div>
      </div>
      <div data-par="12" className={`absolute bottom-6 hidden opacity-60 min-[1400px]:block ${gutter[2]} ${gutter[1] === "l" ? "left-8" : "right-8"}`}>
        {gutter[0]}
      </div>
      <div data-par="20" className={`absolute bottom-0 h-10 opacity-60 md:h-14 ${band[1] === "l" ? "left-4" : "right-4"}`}>
        {band[0]}
      </div>
      <div className="street-grain absolute inset-0" />
      <div className="street-vignette absolute inset-0" />
      <div data-shade className="absolute inset-0 bg-brand-dark opacity-0" />
    </div>
  );
}

// Called from Chapter's matchMedia(FULL) block. `box` is the chapter's pin-spacer when pinned, else the section itself.
// Returns the cleanup for the listener (tweens and triggers are reverted by the matchMedia context).
export function streetMotion(section: HTMLElement, box: HTMLElement) {
  section.querySelectorAll<HTMLElement>("[data-par]").forEach((el) => {
    const d = Number(el.dataset.par);
    gsap.fromTo(el, { yPercent: -d }, { yPercent: d, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true } });
  });

  const steam = section.querySelectorAll("[data-steam]");
  if (!steam.length) return () => {};
  const loop = gsap.fromTo(steam, { opacity: 0.6, y: 0 }, { opacity: 0, y: -12, duration: 2.4, ease: "power1.out", repeat: -1, stagger: 0.8, paused: true });
  // onToggle fires inside create(), before `st` exists: read the active flag from the callback's own argument
  let active = false;
  const sync = () => void loop.paused(document.hidden || !active);
  ScrollTrigger.create({ trigger: box, start: "top bottom", end: "bottom top", onToggle: (s) => ((active = s.isActive), sync()) });
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => document.removeEventListener("visibilitychange", sync);
}
