"use client";

import { useEffect, useRef } from "react";

const TINTA = "#0b2540";
const CELESTE = "#0b67ad";
const PASO_TIPO = 64; // tamaño al que se dibujan las letras una sola vez; después se escalan
const VUELTAS = 4;

type Letra = { ch: string; c: 0 | 1; s: number; giro: number; ox: number; oy: number; vx: number; vy: number; espera: number };

/**
 * El 0 del 404: la misma hélice de letras de la portada, cerrada en un anillo.
 * El lienzo ocupa toda la sección (la primera `section` que lo contiene) para que las letras lleguen de afuera.
 */
export function CeroAdn({ cadenas, className = "" }: { cadenas: [string, string]; className?: string }) {
  const hueco = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const esp = hueco.current;
    const cv = lienzo.current;
    const sec = esp?.closest("section");
    const ctx = cv?.getContext("2d");
    if (!esp || !cv || !sec || !ctx) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const familia = getComputedStyle(cv).fontFamily;

    let w = 0, h = 0, dpr = 1, cx = 0, cy = 0, amp = 20, tam = 16, largo = 1, k = 0.05, comp = 1;
    let camino: { x: number; y: number; a: number }[] = [];
    let letras: Letra[] = [];
    let sellos = new Map<string, { img: HTMLCanvasElement; ancho: number }>();
    let fase = 0, corre = 0, antes = 0, raf = 0, visible = true, tiempo = 0, vivo = true;
    const puntero = { x: 0, y: 0, activo: false };

    const sello = (ch: string, c: 0 | 1) => {
      const ya = sellos.get(c + ch);
      if (ya) return ya;
      const img = document.createElement("canvas");
      const g = img.getContext("2d")!;
      const fuente = `800 ${PASO_TIPO}px ${familia}`;
      g.font = fuente;
      const ancho = g.measureText(ch).width;
      img.width = Math.ceil(ancho + 12);
      img.height = Math.ceil(PASO_TIPO * 1.3);
      g.font = fuente;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = c ? CELESTE : TINTA;
      g.fillText(ch, img.width / 2, img.height / 2);
      const nuevo = { img, ancho };
      sellos.set(c + ch, nuevo);
      return nuevo;
    };

    /** Punto del óvalo a `s` píxeles de recorrido desde arriba, en sentido horario. */
    const en = (s: number) => camino[Math.floor((((s % largo) + largo) % largo) / largo * camino.length) % camino.length];

    /** Mide el óvalo con pasos iguales de recorrido, así las letras quedan parejas en las curvas. */
    const trazar = (rx: number, ry: number) => {
      const N = 2400;
      const pts = Array.from({ length: N + 1 }, (_, i) => {
        const f = (i / N) * Math.PI * 2 - Math.PI / 2;
        return { x: rx * Math.cos(f), y: ry * Math.sin(f), a: Math.atan2(ry * Math.cos(f), -rx * Math.sin(f)) };
      });
      const acum = [0];
      for (let i = 1; i <= N; i++) acum.push(acum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
      largo = acum[N];
      let j = 0;
      camino = Array.from({ length: 1440 }, (_, i) => {
        while (acum[j] < (i / 1440) * largo) j++;
        return pts[j];
      });
    };

    const armar = (entrada: boolean) => {
      letras = ([0, 1] as const).flatMap((c) => {
        const chars = Array.from(cadenas[c]);
        const anchos = chars.map((ch) => (ch === " " ? PASO_TIPO * 0.22 : sello(ch, c).ancho + 5) * (tam / PASO_TIPO));
        const frase = anchos.reduce((a, b) => a + b, 0) / comp;
        // La frase entra una cantidad justa de veces: el anillo cierra sin cortar palabras.
        const veces = Math.max(1, Math.round(largo / frase));
        const ajuste = largo / (veces * frase) / comp;
        const viejas = letras.filter((l) => l.c === c);
        let s = 0;
        return Array.from({ length: veces * chars.length }, (_, i) => {
          const paso = anchos[i % chars.length] * ajuste;
          s += paso;
          const v = viejas[i];
          const l: Letra = { ch: chars[i % chars.length], c, s: s - paso / 2, giro: v?.giro ?? (Math.random() - 0.5) * 5, ox: v?.ox ?? 0, oy: v?.oy ?? 0, vx: 0, vy: 0, espera: v?.espera ?? 0 };
          if (entrada && !quieto) {
            l.ox = (Math.random() - 0.5) * w * 1.1;
            l.oy = (Math.random() - 0.5) * h * 1.1;
            l.espera = 0.2 + (s / largo) * 0.8 + Math.random() * 0.2;
          }
          return l;
        });
      });
    };

    const lugar = (l: Letra) => {
      const p = en(l.s + corre);
      const f = k * (l.s + corre) + fase + (l.c ? Math.PI : 0);
      const d = amp * Math.sin(f);
      return { x: p.x - Math.sin(p.a) * d, y: p.y + Math.cos(p.a) * d, a: p.a, z: Math.cos(f) };
    };

    const pintar = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cadena = (frente: boolean) => {
        for (const l of letras) {
          if (l.ch === " ") continue;
          const { x, y, a, z } = lugar(l);
          if (z >= 0 !== frente) continue;
          const lejos = Math.min(1, Math.hypot(l.ox, l.oy) / 160);
          const pend = amp * k * z;
          const ang = a + Math.atan(pend) * (1 - lejos) + l.giro * lejos;
          const e = (tam / PASO_TIPO) * (0.88 + 0.18 * z);
          const angosta = (Math.hypot(1, pend) / comp) * (1 - lejos) + lejos;
          const ca = Math.cos(ang) * e, sa = Math.sin(ang) * e;
          const { img } = sello(l.ch, l.c);
          ctx.setTransform(dpr * ca * angosta, dpr * sa * angosta, -dpr * sa, dpr * ca, dpr * (cx + x + l.ox), dpr * (cy + y + l.oy));
          ctx.globalAlpha = frente ? 0.76 + 0.24 * z : 0.3 + 0.14 * z;
          ctx.drawImage(img, -img.width / 2, -img.height / 2);
        }
      };
      cadena(false);
      const orden = letras.length ? 1 - Math.min(1, letras.reduce((t, l) => t + Math.hypot(l.ox, l.oy), 0) / letras.length / 45) : 0;
      if (orden > 0.02) {
        ctx.setTransform(dpr, 0, 0, dpr, dpr * cx, dpr * cy);
        ctx.lineCap = "round";
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = TINTA;
        ctx.globalAlpha = orden * 0.3;
        const total = VUELTAS * 12;
        for (let i = 0; i < total; i++) {
          const s = (i / total) * largo;
          const p = en(s);
          const m = Math.abs(amp * Math.sin(k * s + fase)) - tam * 0.6;
          if (m < 2) continue;
          const nx = -Math.sin(p.a) * m, ny = Math.cos(p.a) * m;
          ctx.beginPath();
          ctx.moveTo(p.x - nx, p.y - ny);
          ctx.lineTo(p.x + nx, p.y + ny);
          ctx.stroke();
        }
      }
      cadena(true);
      ctx.globalAlpha = 1;
    };

    const mover = (dt: number) => {
      const radio = amp * 3;
      for (const l of letras) {
        if (tiempo < l.espera) continue;
        let ax = -26 * l.ox - 7.6 * l.vx, ay = -26 * l.oy - 7.6 * l.vy;
        if (puntero.activo) {
          const p = lugar(l);
          const dx = cx + p.x + l.ox - puntero.x, dy = cy + p.y + l.oy - puntero.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < radio) { const f = (1 - d / radio) * 2200; ax += (dx / d) * f; ay += (dy / d) * f; }
        }
        l.vx += ax * dt; l.vy += ay * dt;
        l.ox += l.vx * dt; l.oy += l.vy * dt;
      }
    };

    const cuadro = (t: number) => {
      raf = 0;
      const dt = Math.min(0.05, antes ? (t - antes) / 1000 : 0.016);
      antes = t;
      tiempo += dt;
      fase -= dt * 0.7;
      corre += dt * tam * 0.35;
      mover(dt / 2);
      mover(dt / 2);
      pintar();
      if (visible) raf = requestAnimationFrame(cuadro);
    };
    const arrancar = () => {
      if (quieto) return pintar();
      if (!raf && visible) { antes = 0; raf = requestAnimationFrame(cuadro); }
    };

    const medir = () => {
      const primera = w === 0;
      const rs = sec.getBoundingClientRect(), re = esp.getBoundingClientRect();
      w = rs.width; h = rs.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      cx = re.left - rs.left + re.width / 2;
      cy = re.top - rs.top + re.height / 2;
      tam = re.height * (re.height < 240 ? 0.1 : 0.08);
      amp = re.height * 0.086;
      const borde = amp + tam * 0.5;
      trazar(re.width / 2 - borde, re.height / 2 - borde);
      k = (Math.PI * 2 * VUELTAS) / largo;
      comp = Math.sqrt(1 + (amp * k) ** 2 / 2);
      armar(primera);
      pintar();
    };

    // Solo con mouse: en el celular el dedo que baja la página no desarma nada.
    const alMover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = cv.getBoundingClientRect();
      puntero.x = e.clientX - r.left; puntero.y = e.clientY - r.top;
      puntero.activo = true;
    };
    const alSalir = () => { puntero.activo = false; };

    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(sec);
    ro.observe(esp);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); });
    io.observe(sec);
    document.fonts.ready.then(() => {
      if (!vivo) return;
      sellos = new Map();
      armar(false);
      if (quieto) pintar();
    });
    if (!quieto) {
      sec.addEventListener("pointermove", alMover, { passive: true });
      sec.addEventListener("pointerleave", alSalir);
    }
    arrancar();
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      sec.removeEventListener("pointermove", alMover);
      sec.removeEventListener("pointerleave", alSalir);
    };
  }, [cadenas]);

  return (
    <>
      <canvas ref={lienzo} className="font-display pointer-events-none absolute inset-0 h-full w-full" />
      <div ref={hueco} className={className} />
    </>
  );
}
