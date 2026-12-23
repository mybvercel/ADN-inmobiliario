"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { ETAPAS } from "@/lib/site";
import { track } from "@/lib/track";

const TINTA = "#0b2540";
const CELESTE = "#0b67ad";
const PASO_TIPO = 64; // tamaño al que se dibujan las letras una sola vez; después se escalan

type Letra = { ch: string; s: 0 | 1; x: number; giro: number; ox: number; oy: number; vx: number; vy: number; espera: number };

/**
 * Hero: un montón de letras sueltas se ordena y forma una doble hélice.
 * Una cadena dice «tu inmobiliaria»; la otra, las etapas de su trabajo.
 */
export function HeroAdn({ titulo, socios, botones }: { titulo: ReactNode; socios: ReactNode; botones: [string, string] }) {
  const seccion = useRef<HTMLElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const hueco = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sec = seccion.current;
    const cv = lienzo.current;
    const esp = hueco.current;
    const ctx = cv?.getContext("2d");
    if (!sec || !cv || !esp || !ctx) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const familia = getComputedStyle(cv).fontFamily;

    let w = 0, h = 0, dpr = 1, cy = 0, amp = 80, tam = 28, k = 0.012, ladeo = 0, largo = 0, comp = 1;
    let letras: Letra[] = [];
    let fase = 0.6, antes = 0, raf = 0, visible = true, tiempo = 0;
    let sellos = new Map<string, { img: HTMLCanvasElement; ancho: number }>();
    const puntero = { x: -9999, y: -9999, activo: false };

    /** Cada letra se dibuja una vez y se reutiliza como imagen: mover 200 letras no cuesta nada. */
    const sello = (ch: string, s: 0 | 1) => {
      const id = s + ch;
      const ya = sellos.get(id);
      if (ya) return ya;
      const img = document.createElement("canvas");
      const c = img.getContext("2d")!;
      const fuente = `800 ${PASO_TIPO}px ${familia}`;
      c.font = fuente;
      const ancho = c.measureText(ch).width;
      img.width = Math.ceil(ancho + 12);
      img.height = Math.ceil(PASO_TIPO * 1.3);
      c.font = fuente;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = s ? CELESTE : TINTA;
      c.fillText(ch, img.width / 2, img.height / 2);
      const nuevo = { img, ancho };
      sellos.set(id, nuevo);
      return nuevo;
    };

    const enHelice = (l: { x: number; s: 0 | 1 }) => {
      const a = k * l.x + fase + (l.s ? Math.PI : 0);
      return { y: amp * Math.sin(a), z: Math.cos(a) };
    };

    /** Rearma las dos cadenas. Las letras que ya estaban se deslizan a su lugar nuevo. */
    const armar = (entrada: boolean) => {
      const cadenas = ["TU INMOBILIARIA · ", `${ETAPAS.join(" · ").toUpperCase()} · `];
      const nuevas: Letra[] = [];
      ([0, 1] as const).forEach((s) => {
        const viejas = letras.filter((l) => l.s === s);
        const chars = Array.from(cadenas[s]);
        let x = -largo / 2;
        for (let i = 0; x < largo / 2 && i < 400; i++) {
          const ch = chars[i % chars.length];
          const paso = ((ch === " " ? PASO_TIPO * 0.22 : sello(ch, s).ancho + 5) * (tam / PASO_TIPO)) / comp;
          x += paso / 2;
          const v = viejas[i];
          const l: Letra = { ch, s, x, giro: v?.giro ?? (Math.random() - 0.5) * 5, ox: 0, oy: 0, vx: v?.vx ?? 0, vy: v?.vy ?? 0, espera: v?.espera ?? 0 };
          if (entrada && !quieto) {
            l.ox = (Math.random() - 0.5) * w * 1.1 - x * 0.55;
            l.oy = (Math.random() - 0.5) * h * 1.15;
            l.espera = 0.35 + (x / largo + 0.5) * 0.9 + Math.random() * 0.25;
          } else if (v) {
            l.ox = v.x + v.ox - x;
            l.oy = v.oy;
          }
          x += paso / 2;
          nuevas.push(l);
        }
      });
      letras = nuevas;
    };

    const pintar = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cos = Math.cos(ladeo), sen = Math.sin(ladeo);
      const base = (a: number, b: number, c: number, d: number, x: number, y: number) =>
        ctx.setTransform(dpr * (cos * a - sen * b), dpr * (sen * a + cos * b), dpr * (cos * c - sen * d), dpr * (sen * c + cos * d), dpr * (w / 2 + cos * x - sen * y), dpr * (cy + sen * x + cos * y));

      const cadena = (frente: boolean) => {
        for (const l of letras) {
          if (l.ch === " ") continue;
          const { y, z } = enHelice(l);
          if (z >= 0 !== frente) continue;
          const lejos = Math.min(1, Math.hypot(l.ox, l.oy) / 160);
          // En la hélice la letra sigue la cinta y se angosta en las curvas; suelta, gira libre.
          const pend = amp * k * z;
          const ang = Math.atan(pend) * (1 - lejos) + l.giro * lejos;
          const angosta = (Math.hypot(1, pend) / comp) * (1 - lejos) + lejos;
          const e = (tam / PASO_TIPO) * (0.86 + 0.2 * z);
          const { img } = sello(l.ch, l.s);
          const ca = Math.cos(ang), sa = Math.sin(ang);
          base(ca * e * angosta, sa * e * angosta, -sa * e, ca * e, l.x + l.ox, y + l.oy);
          ctx.globalAlpha = frente ? 0.72 + 0.28 * z : 0.34 + 0.16 * z;
          ctx.drawImage(img, -img.width / 2, -img.height / 2);
        }
      };

      cadena(false);
      // Peldaños: aparecen a medida que la hélice queda ordenada.
      const orden = letras.length ? 1 - Math.min(1, letras.reduce((t, l) => t + Math.hypot(l.ox, l.oy), 0) / letras.length / 45) : 0;
      if (orden > 0.02) {
        base(1, 0, 0, 1, 0, 0);
        ctx.lineCap = "round";
        const sep = Math.PI / k / 7;
        for (let x = -Math.floor(largo / 2 / sep) * sep; x < largo / 2; x += sep) {
          const y = amp * Math.sin(k * x + fase);
          const m = Math.max(0, Math.abs(y) - tam * 0.62);
          if (m < 3) continue;
          ctx.globalAlpha = orden * 0.3;
          ctx.strokeStyle = TINTA;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x, -m);
          ctx.lineTo(x, m);
          ctx.stroke();
        }
      }
      cadena(true);
      ctx.globalAlpha = 1;
    };

    const mover = (dt: number) => {
      const cos = Math.cos(ladeo), sen = Math.sin(ladeo);
      const px = puntero.x - w / 2, py = puntero.y - cy;
      const lx = cos * px + sen * py, ly = -sen * px + cos * py;
      const radio = amp * 0.95;
      for (const l of letras) {
        if (tiempo < l.espera) continue;
        let ax = -26 * l.ox - 7.6 * l.vx, ay = -26 * l.oy - 7.6 * l.vy;
        if (puntero.activo) {
          const dx = l.x + l.ox - lx, dy = enHelice(l).y + l.oy - ly;
          const d = Math.hypot(dx, dy) || 1;
          if (d < radio) {
            const f = (1 - d / radio) * 2600;
            ax += (dx / d) * f;
            ay += (dy / d) * f;
          }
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
      fase -= dt * 0.55;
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
      if (!primera && w === sec.clientWidth && h === sec.clientHeight) return;
      w = sec.clientWidth; h = sec.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = w * dpr; cv.height = h * dpr;
      const chico = w < 768;
      ladeo = chico ? -0.14 : -0.075;
      cy = esp.offsetTop + esp.offsetHeight / 2;
      tam = chico ? 21 : Math.min(46, w * 0.03);
      const sube = Math.abs(Math.sin(ladeo)) * w * 0.42;
      amp = Math.max(chico ? 46 : 54, Math.min(esp.offsetHeight / 2 - tam * 0.45 - sube * 0.85, chico ? 86 : 150));
      k = (Math.PI * 2) / (chico ? Math.max(270, amp * 3.9) : amp * 5.2);
      comp = Math.hypot(1, amp * k);
      largo = w * 1.14;
      armar(primera);
      if (quieto || !primera) pintar();
    };

    // Solo con mouse: en el celular el dedo que baja la página no tiene que desarmar la hélice.
    const alMover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = cv.getBoundingClientRect();
      puntero.x = e.clientX - r.left; puntero.y = e.clientY - r.top;
      puntero.activo = true;
    };
    const alTocar = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || (e.target as HTMLElement).closest("a,button")) return;
      alMover(e);
      const cos = Math.cos(ladeo), sen = Math.sin(ladeo);
      const lx = cos * (puntero.x - w / 2) + sen * (puntero.y - cy);
      for (const l of letras) {
        const f = Math.max(0.25, 1 - Math.abs(l.x - lx) / (w * 0.6));
        l.vx += (Math.random() - 0.5) * 2600 * f; l.vy += (Math.random() - 0.5) * 2600 * f;
      }
    };
    const alSalir = () => { puntero.activo = false; };

    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(sec);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }, { threshold: 0 });
    // Mientras se ve el hero en celular, los globos flotantes se esconden para no tapar los botones.
    const raiz = document.documentElement;
    const ioGlobos = new IntersectionObserver(([e]) => { if (e.intersectionRatio > 0.45) raiz.dataset.hero = ""; else delete raiz.dataset.hero; }, { threshold: [0, 0.45, 0.5] });
    ioGlobos.observe(sec);
    io.observe(sec);
    let vivo = true;
    document.fonts.ready.then(() => {
      if (!vivo) return;
      sellos = new Map();
      armar(tiempo < 0.35);
      if (quieto) pintar();
    });
    if (!quieto) {
      sec.addEventListener("pointermove", alMover, { passive: true });
      sec.addEventListener("pointerdown", alTocar, { passive: true });
      sec.addEventListener("pointerleave", alSalir);
      sec.addEventListener("pointerup", alSalir);
      sec.addEventListener("pointercancel", alSalir);
    }
    arrancar();
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); ioGlobos.disconnect();
      delete raiz.dataset.hero;
      sec.removeEventListener("pointermove", alMover);
      sec.removeEventListener("pointerdown", alTocar);
      sec.removeEventListener("pointerleave", alSalir);
      sec.removeEventListener("pointerup", alSalir);
      sec.removeEventListener("pointercancel", alSalir);
    };
  }, []);

  return (
    <section ref={seccion} className="relative flex h-[calc(100svh-104px)] min-h-[590px] max-h-[760px] flex-col overflow-hidden hero-fondo text-ink md:h-[calc(100svh-120px)] md:max-h-[860px]">
      <canvas ref={lienzo} aria-hidden className="font-display pointer-events-none absolute inset-0 h-full w-full" />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-8 md:px-8 md:pt-12">{titulo}</div>
      <div ref={hueco} aria-hidden className="min-h-0 flex-1" />
      <div className="relative z-10 mx-auto flex w-full max-w-[420px] flex-col items-center gap-3 px-5 pb-6 md:max-w-6xl md:px-8 md:pb-9">
        <div className="grid w-full gap-3 md:w-[340px]">
          <Link href="/diagnostico" onClick={() => track("cta_click", { ubicacion: "hero" })} className="btn btn-primary min-h-[58px] w-full justify-center px-9 text-[17px]">
            {botones[0]} <span className="arrow" aria-hidden>⟶</span>
          </Link>
          <Link href="/#agendar" onClick={() => track("cta_click", { ubicacion: "hero_agendar" })} className="btn btn-sky min-h-[58px] w-full justify-center px-9 text-[17px]">
            {botones[1]}
          </Link>
        </div>
        <div className="mt-1 lg:absolute lg:bottom-11 lg:left-8 lg:mt-0">{socios}</div>
      </div>
    </section>
  );
}
