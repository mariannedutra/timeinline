import type { Ctx } from "./Chapter";
import { gsap, ScrollTrigger } from "./gsap";

// While the chapter is on screen, the king blinks every few seconds. After `wait` ms with no scroll, pointer or key, he naps
// (eyes closed, "z" letters rising). Any input wakes him.
export function napWhenIdle({ q, section }: Ctx, wait = 8000) {
  const eyes = q("[data-eyes]")[0];
  const zs = q("[data-z]");
  const blink = gsap.timeline({ repeat: -1, repeatDelay: 3.4 }).set(eyes, { opacity: 1 }).set(eyes, { opacity: 0 }, "+=0.12");
  const zz = gsap
    .timeline({ paused: true, repeat: -1 })
    .fromTo(zs, { y: 0, opacity: 0 }, { y: -90, opacity: 1, duration: 1.1, ease: "none", stagger: 0.7 })
    .to(zs, { y: -130, opacity: 0, duration: 1.1, ease: "none", stagger: 0.7 }, 1.1);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let napping = false;
  let live = false;
  const sleep = () => {
    napping = true;
    blink.pause();
    gsap.set(eyes, { opacity: 1 });
    zz.play();
  };
  const wake = () => {
    if (napping) {
      napping = false;
      zz.pause(0);
      gsap.set(eyes, { opacity: 0 });
      blink.restart();
    }
    clearTimeout(timer);
    if (live) timer = setTimeout(sleep, wait);
  };
  const events = ["scroll", "wheel", "pointermove", "pointerdown", "keydown", "touchstart"];
  events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
  ScrollTrigger.create({ trigger: section, start: "top bottom", end: "bottom top", onToggle: (s) => ((live = s.isActive), wake()) });
  return () => {
    clearTimeout(timer);
    events.forEach((e) => window.removeEventListener(e, wake));
  };
}
