"use client";

import { useEffect, useRef, useState } from "react";
import { waLink } from "@/lib/site";
import { FaqList } from "./ui";

/**
 * Globo flotante de preguntas frecuentes, arriba del de WhatsApp.
 * El panel queda siempre en la página (oculto) para que las respuestas sigan siendo indexables.
 */
export function FaqFloat({ items }: { items: { q: string; a: string; dato?: string }[] }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        boton.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !boton.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <>
      <div
        ref={panel}
        id="faq-panel"
        role="dialog"
        aria-label="Preguntas frecuentes"
        data-open={open}
        inert={!open}
        className="faq-panel fixed right-4 bottom-[14.5rem] z-50 flex max-h-[min(560px,calc(100svh-16.5rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[24px] border border-line bg-white text-ink shadow-[0_28px_60px_-20px_rgb(11_37_64/0.45)] md:bottom-[10rem]"
      >
        <div className="flex items-center justify-between gap-4 bg-ink px-6 py-5 text-white">
          <p className="font-display text-[1.25rem] leading-tight">
            Preguntas <span className="text-turq">frecuentes</span>
          </p>
          <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-xl leading-none transition-colors hover:bg-white/20">
            ×
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6">
          <FaqList items={items} />
        </div>
        <a href={waLink()} target="_blank" rel="noopener" className="border-t border-line px-6 py-4 text-[14px] font-semibold transition-colors hover:bg-paper">
          ¿No está tu pregunta? <span className="text-sky-deep underline underline-offset-4">Escribinos por WhatsApp</span>
        </a>
      </div>

      <button
        ref={boton}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="faq-panel"
        aria-label={open ? "Cerrar preguntas frecuentes" : "Preguntas frecuentes"}
        className="globo fixed right-4 bottom-[10.5rem] z-40 flex h-13 w-13 items-center justify-center rounded-full bg-ink text-turq ring-2 ring-turq/60 shadow-[0_10px_24px_-8px_rgb(0_0_0/0.45)] transition-transform duration-200 ease-[var(--ease-out)] active:scale-95 md:bottom-[6rem]"
      >
        <span aria-hidden className="font-display text-[1.5rem] leading-none">{open ? "×" : "?"}</span>
      </button>
    </>
  );
}
