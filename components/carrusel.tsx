"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Carrusel sin flechas: la tarjeta del centro va grande y las de los costados más chicas.
 * Pasa solo cada `intervalo` ms mientras está en pantalla. Con el mouse encima se frena;
 * si el visitante toca, desliza o elige una tarjeta, manda él y ya no pasa solo.
 * Cada tarjeta queda envuelta en un `group/c` con `data-activo`, para estilar la del centro desde afuera.
 */
export function Carrusel({ children, intervalo = 5000, etiqueta, className = "" }: { children: ReactNode; intervalo?: number; etiqueta: string; className?: string }) {
  const items = Children.toArray(children);
  const n = items.length;
  const [activo, setActivo] = useState(0);
  const [elegido, setElegido] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const inicioX = useRef<number | null>(null);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (elegido || hover || !visible || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActivo((a) => (a + 1) % n), intervalo);
    return () => clearTimeout(t);
  }, [activo, elegido, hover, visible, intervalo, n]);

  const ir = (i: number) => {
    setActivo(((i % n) + n) % n);
    setElegido(true);
  };

  return (
    <div
      ref={raiz}
      role="region"
      aria-roledescription="carrusel"
      aria-label={etiqueta}
      className={className}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
    >
      <div
        className="grid touch-pan-y [--paso:86%] sm:[--paso:92%] md:[--paso:104%]"
        onPointerDown={(e) => (inicioX.current = e.clientX)}
        onPointerUp={(e) => {
          if (inicioX.current === null) return;
          const dx = e.clientX - inicioX.current;
          inicioX.current = null;
          // deslizar cambia de tarjeta; un toque solo la deja quieta
          if (Math.abs(dx) > 40) ir(activo + (dx < 0 ? 1 : -1));
          else setElegido(true);
        }}
      >
        {items.map((item, i) => {
          let o = (i - activo + n) % n;
          if (o > n / 2) o -= n;
          const centro = o === 0;
          const cerca = Math.abs(o) <= 1;
          return (
            <div
              key={i}
              data-activo={centro}
              className="group/c relative col-start-1 row-start-1 w-[80%] max-w-[360px] justify-self-center transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-[58%] md:w-[42%] lg:w-[34%]"
              style={{
                transform: `translateX(calc(${o} * var(--paso))) scale(${centro ? 1 : 0.8})`,
                opacity: centro ? 1 : cerca ? 0.45 : 0,
                zIndex: centro ? 2 : 1,
              }}
            >
              {/* las de los costados se eligen tocándolas */}
              {!centro && cerca && <button type="button" tabIndex={-1} aria-hidden className="absolute inset-0 z-10 cursor-pointer" onClick={() => ir(i)} />}
              <div inert={!centro} aria-hidden={!centro} className="h-full">
                {item}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center gap-2">
        {items.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => ir(i)}
            aria-label={`Ver ${i + 1} de ${n}`}
            aria-current={i === activo}
            className="grid h-8 place-items-center px-1"
          >
            <span className={`block h-2 rounded-full transition-all duration-500 ${i === activo ? "w-7 bg-ink" : "w-2 bg-mist"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
