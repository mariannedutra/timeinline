"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ease, FULL } from "@/lib/motion";
import { Button } from "./Button";
import { Icon } from "./Icon";

/**
 * Painel: modal centralizado no desktop, folha de baixo no celular.
 * Usa <dialog>.showModal(): o navegador cuida de trava de foco, Esc e inércia do fundo.
 */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current!;
    opener.current ??= document.activeElement;
    if (!d.open) d.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        gsap.from(ref.current, { y: 48, scale: 0.97, opacity: 0, duration: 0.45, ease: ease.snap, clearProps: "transform,opacity" });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <dialog
      ref={ref}
      aria-modal="true"
      aria-labelledby={id}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-lg border border-line bg-paper p-5 text-ink backdrop:bg-brand-dark/75 md:inset-0 md:m-auto md:h-fit md:max-h-[90dvh] md:max-w-4xl md:rounded-lg md:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={id} className="text-title font-medium tracking-[-0.045em]">
          {title}
        </h2>
        <Button variant="ghost" aria-label="Close" onClick={() => ref.current?.close()} className="shrink-0 px-3">
          <Icon name="close" />
        </Button>
      </div>
      {children}
    </dialog>
  );
}
