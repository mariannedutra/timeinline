"use client";

import { useEffect } from "react";
import { dur, ease, FULL } from "@/lib/motion";
import { gsap } from "./gsap";

// Tudo aparece no scroll, pela metáfora de edição: texto é "cortado" (clip-path da direita para 0, como aparar um clipe);
// chip e tag aparecem como keyframe (pop). O hero fica de fora: tem a própria entrada. Movimento reduzido: nada é escondido.
// Mede com getBoundingClientRect: o IntersectionObserver ignora elementos totalmente recortados pelo clip-path.
export function Reveals() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(FULL, () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-cut],[data-pop]");
      const cut = (e: HTMLElement) => e.hasAttribute("data-cut");
      gsap.set(els.filter(cut), { clipPath: "inset(0 100% 0 0)" });
      gsap.set(els.filter((e) => !cut(e)), { scale: 0, opacity: 0 });
      let pending = els;
      const check = () => {
        const line = window.innerHeight * 0.94;
        let i = 0;
        pending = pending.filter((el) => {
          if (el.getBoundingClientRect().top > line) return true;
          const delay = i++ * 0.08;
          if (cut(el)) gsap.to(el, { clipPath: "inset(0 0% 0 0)", duration: dur.slow, delay, ease: ease.inOut, clearProps: "clipPath" });
          else gsap.to(el, { scale: 1, opacity: 1, duration: dur.base, delay, ease: ease.snap, clearProps: "transform,opacity" });
          return false;
        });
      };
      check();
      window.addEventListener("scroll", check, { passive: true });
      window.addEventListener("resize", check);
      return () => {
        window.removeEventListener("scroll", check);
        window.removeEventListener("resize", check);
      };
    });
    return () => mm.revert();
  }, []);
  return null;
}
