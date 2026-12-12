import { animate, createSpring, utils } from "animejs";

// Balão começa escondido (escala 0) só quando o movimento está liberado.
export function hideBubble(el: HTMLElement) {
  el.dataset.on = "0";
  utils.set(el, { scale: 0, transformOrigin: "50% 100%" });
}

// Pop com mola ao entrar; saída curta. Chamar de novo com o mesmo estado não faz nada.
export function popBubble(el: HTMLElement, on: boolean, delay = 0) {
  if ((el.dataset.on === "1") === on) return;
  el.dataset.on = on ? "1" : "0";
  animate(el, on ? { scale: [0, 1], delay, ease: createSpring({ stiffness: 260, damping: 11 }) } : { scale: 0, duration: 120, ease: "outQuad" });
}
