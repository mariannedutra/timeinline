import { animate, utils } from "animejs";

const parts = (el: HTMLElement) => ({
  text: el.querySelector<HTMLElement>("[data-spray=text]")!,
  mist: el.querySelector<HTMLElement>("[data-spray=mist]")!,
  drips: [...el.querySelectorAll<HTMLElement>("[data-spray=drip]")],
});
const SHUT = "inset(-20% 105% -20% -5%)";
const OPEN = "inset(-20% -5% -20% -5%)";
// Irregular de propósito: o traço do spray não anda em velocidade constante.
const jitter = (t: number) => Math.min(1, t + Math.sin(t * 38) * 0.03 * (1 - t));

// Grafite começa apagado só quando o movimento está liberado.
export function hideBubble(el: HTMLElement) {
  const { text, mist, drips } = parts(el);
  el.dataset.on = "0";
  utils.set(text, { clipPath: SHUT, opacity: 1 });
  utils.set(mist, { opacity: 0 });
  utils.set(drips, { scaleY: 0, opacity: 1 });
}

// Tudo visível, sem estilo inline sobrando (movimento reduzido assume).
export function showBubble(el: HTMLElement) {
  const { text, mist, drips } = parts(el);
  el.dataset.on = "1";
  [text, mist, ...drips].forEach((n) => n.removeAttribute("style"));
}

// Spray abre da esquerda para a direita; pingos escorrem depois. Chamar de novo com o mesmo estado não faz nada.
export function popBubble(el: HTMLElement, on: boolean, delay = 0) {
  if ((el.dataset.on === "1") === on) return;
  el.dataset.on = on ? "1" : "0";
  const { text, mist, drips } = parts(el);
  utils.remove([text, mist, ...drips]); // stop a half-done pop, or its mist keyframes outlive the fade-out
  if (!on) {
    animate([text, mist, ...drips], { opacity: 0, duration: 120, ease: "outQuad" });
    return;
  }
  utils.set([text, ...drips], { opacity: 1 });
  animate(text, { clipPath: [SHUT, OPEN], duration: 650, delay, ease: jitter });
  animate(mist, { opacity: [{ from: 0, to: 0.8, duration: 200 }, { to: 0.35, duration: 500 }], delay });
  animate(drips, { scaleY: [0, 1], duration: 900, delay: (_, i) => delay + 600 + (i ?? 0) * 180, ease: "inQuad" });
}
