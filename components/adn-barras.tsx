"use client";

import { useEffect, useRef } from "react";

const TURQ = [47, 211, 197];
const CELESTE = [73, 180, 236];
const BLANCO = [255, 255, 255];

const color = (c: number[], a: number) => `rgb(${c[0]} ${c[1]} ${c[2]} / ${a.toFixed(3)})`;

/**
 * Doble hélice hecha sólo de barras: sus puntas dibujan las dos cadenas y el conjunto gira.
 * Las palabras van quietas y derechas sobre el eje; las barras se abren para dejarlas leer.
 * Se acuesta sola cuando el lienzo es más ancho que alto.
 */
export function AdnBarras({ palabras, className }: { palabras: string[]; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const familia = getComputedStyle(cv).fontFamily;
    let w = 0, h = 0, dpr = 1, fase = 0.4, abre = quieto ? 1 : 0, antes = 0, raf = 0, visible = false;
    let acostada = false, tam = 24, anchos: number[] = [];

    const medirTexto = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = `700 ${tam}px ${familia}`;
      anchos = palabras.map((p) => ctx.measureText(p).width);
    };

    const pintar = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const largo = acostada ? w : h;
      const A = (acostada ? h : w) / 2 - 8;
      const medio = (acostada ? h : w) / 2;
      const tramo = largo / palabras.length;
      const porTramo = acostada ? Math.round(tramo / 13) : Math.round(tramo / 8);
      const sep = tramo / porTramo;
      const grosor = acostada ? 4 : 3;
      const vuelta = acostada ? tramo * 3.2 : tramo * 5.3;
      ctx.lineCap = "round";

      const linea = (p: number, a: number, b: number) => {
        ctx.beginPath();
        if (acostada) { ctx.moveTo(p, medio + a); ctx.lineTo(p, medio + b); }
        else { ctx.moveTo(medio + a, p); ctx.lineTo(medio + b, p); }
        ctx.stroke();
      };

      for (let i = 0; i < palabras.length * porTramo; i++) {
        const p = (i + 0.5) * sep;
        const ang = (p / vuelta) * Math.PI * 2 + fase;
        const e = A * abre * Math.cos(ang);
        const z = Math.sin(ang);
        const j = Math.floor(p / tramo);
        const d = Math.abs(p - (j + 0.5) * tramo);
        // Hueco que se le deja a la palabra
        const hueco = acostada ? (d < anchos[j] / 2 + 9 ? tam * 0.95 : 0) : d < tam * 0.66 ? anchos[j] / 2 + 14 : 0;
        const largoBarra = Math.abs(e);
        const lados: [number, number[], number][] = [[Math.sign(e) || 1, TURQ, z], [-(Math.sign(e) || 1), CELESTE, -z]];
        for (const [lado, c, prof] of lados) {
          if (largoBarra <= hueco + 2) continue;
          const luz = 0.3 + 0.35 * (prof + 1);
          ctx.lineWidth = grosor;
          const g = acostada
            ? ctx.createLinearGradient(0, medio + lado * hueco, 0, medio + lado * largoBarra)
            : ctx.createLinearGradient(medio + lado * hueco, 0, medio + lado * largoBarra, 0);
          g.addColorStop(0, color(c, 0.05 + 0.1 * luz));
          g.addColorStop(1, color(c, luz));
          ctx.strokeStyle = g;
          linea(p, lado * hueco, lado * largoBarra);
          // Punta: más grande y clara cuando pasa por delante
          ctx.fillStyle = prof > 0 ? color(BLANCO, 0.45 + 0.55 * prof) : color(c, luz);
          ctx.beginPath();
          const x = acostada ? p : medio + lado * largoBarra;
          const y = acostada ? medio + lado * largoBarra : p;
          ctx.arc(x, y, grosor * (0.62 + 0.28 * prof), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.font = `700 ${tam}px ${familia}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color(BLANCO, Math.min(1, abre * 1.3));
      palabras.forEach((t, j) => {
        const p = (j + 0.5) * tramo;
        ctx.fillText(t, acostada ? p : medio, acostada ? medio : p + 1);
      });
    };

    const cuadro = (t: number) => {
      raf = 0;
      const dt = Math.min(0.05, antes ? (t - antes) / 1000 : 0.016);
      antes = t;
      fase -= dt * 0.7;
      abre += (1 - abre) * (1 - Math.exp(-dt * 2.6));
      pintar();
      if (visible) raf = requestAnimationFrame(cuadro);
    };
    const arrancar = () => {
      if (!w) return;
      if (quieto) return pintar();
      if (!raf && visible) { antes = 0; raf = requestAnimationFrame(cuadro); }
    };
    const medir = () => {
      if (!cv.clientWidth || (w === cv.clientWidth && h === cv.clientHeight)) return;
      w = cv.clientWidth; h = cv.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = h * dpr;
      acostada = w > h * 1.4;
      tam = acostada ? Math.min(23, w * 0.0155) : Math.min(28, w * 0.072);
      medirTexto(); pintar(); arrancar();
    };

    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); });
    io.observe(cv);
    let vivo = true;
    document.fonts.ready.then(() => { if (vivo && w) { medirTexto(); pintar(); } });
    return () => { vivo = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [palabras]);

  return <canvas ref={ref} role="img" aria-label={palabras.join(", ")} className={`font-display ${className ?? ""}`} />;
}
