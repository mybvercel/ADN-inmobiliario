"use client";

import { useEffect, useRef } from "react";

// ADN animado de verdad, dibujado en canvas en cada cuadro (barato y fluido):
// · la hélice gira: las cintas engordan al pasar adelante y se afinan atrás,
// · el eje ondula despacio, así las curvas se mueven,
// · los pares de bases se abren y se cierran con el giro,
// · un brillo suave recorre las hebras,
// · al entrar se dibuja de punta a punta,
// · opcional: las etapas viajan sobre los cruces más abiertos.

/** Etapas del trabajo de una oficina: los «pares de bases» del ADN inmobiliario. */
export const ETAPAS = ["Captación", "Prelisting", "Tasación", "Seguimiento", "Cierre", "Equipo", "Liderazgo", "Procesos"];

type Props = {
  className?: string;
  /** grosor máximo de cada cinta, en px */
  cinta?: number;
  /** pares de bases por vuelta */
  pares?: number;
  /** velocidad de giro, en radianes por segundo */
  velocidad?: number;
  /** largo de una vuelta respecto del ancho de la hélice */
  vueltaRel?: number;
  /** cuánto ondula el eje, respecto del ancho de la hélice */
  ondula?: number;
  /** hélice de arriba hacia abajo (para celular) */
  vertical?: boolean;
  /** etiquetas que viajan sobre los cruces más abiertos */
  etiquetas?: string[];
  etiquetaTam?: number;
};

const SKY = "#49b4ec";
const TURQ = "#2fd3c5";
const MIST = "#d9e2ea";
const INK = "#0b2540";
const PASO = 4;

export function AdnVivo({ className = "", cinta = 16, pares = 10, velocidad = 0.9, vueltaRel = 3.3, ondula = 0.08, vertical = false, etiquetas = [], etiquetaTam = 14 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clave = etiquetas.join("|");

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const textos = clave ? clave.split("|") : [];
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let t = 0;
    let ultimo = 0;
    let fuente = "sans-serif";
    let inicio = 0;

    const medir = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      fuente = getComputedStyle(cv).fontFamily || fuente;
    };

    const dibujar = (rev: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!w || !h) return;
      // L = largo de la hélice, A = ancho; en vertical se dibuja girada 90°
      const L = vertical ? h : w;
      const A = vertical ? w : h;
      const aPantalla = (x: number, y: number): [number, number] => (vertical ? [A - y, x] : [x, y]);
      if (vertical) ctx.setTransform(0, dpr, -dpr, 0, w * dpr, 0);

      const amp = A * 0.32;
      const vuelta = A * vueltaRel;
      const k = (Math.PI * 2) / vuelta;
      const fase = t * velocidad;
      const eje = (x: number) => A / 2 + A * ondula * Math.sin(x * 0.0032 - t * 0.55);
      const xMax = L * rev;
      const n = Math.max(2, Math.ceil(xMax / PASO) + 1);

      const xs = new Float32Array(n);
      const ya = new Float32Array(n);
      const yb = new Float32Array(n);
      const za = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = Math.min(xMax, i * PASO);
        const a = k * x + fase;
        const s = Math.sin(a);
        const e = eje(x);
        xs[i] = x;
        ya[i] = e + amp * s;
        yb[i] = e - amp * s;
        za[i] = Math.cos(a);
      }
      const hw = (z: number) => (cinta / 2) * (z >= 0 ? 0.32 + 0.68 * z : 0.32 + 0.18 * -z);

      // tramos de una hebra que están adelante (o atrás), como polígonos de ancho variable
      const cintaPath = (ys: Float32Array, signo: number, delante: boolean) => {
        const p = new Path2D();
        let i = 0;
        while (i < n) {
          while (i < n && signo * za[i] >= 0 !== delante) i++;
          if (i >= n) break;
          const desde = Math.max(0, i - 1);
          while (i < n && signo * za[i] >= 0 === delante) i++;
          const hasta = Math.min(n - 1, i);
          p.moveTo(xs[desde], ys[desde] - hw(signo * za[desde]));
          for (let j = desde + 1; j <= hasta; j++) p.lineTo(xs[j], ys[j] - hw(signo * za[j]));
          for (let j = hasta; j >= desde; j--) p.lineTo(xs[j], ys[j] + hw(signo * za[j]));
          p.closePath();
        }
        return p;
      };

      const gA = ctx.createLinearGradient(0, 0, L, 0);
      gA.addColorStop(0, SKY);
      gA.addColorStop(0.5, TURQ);
      gA.addColorStop(1, SKY);
      const gB = ctx.createLinearGradient(0, 0, L, 0);
      gB.addColorStop(0, "#ffffff");
      gB.addColorStop(0.5, MIST);
      gB.addColorStop(1, "#ffffff");

      // atrás
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = gA;
      ctx.fill(cintaPath(ya, 1, false));
      ctx.fillStyle = gB;
      ctx.fill(cintaPath(yb, -1, false));

      // pares de bases: quedan fijos en el eje y se abren y cierran con el giro
      ctx.lineCap = "round";
      ctx.lineWidth = cinta * 0.26;
      const sep = vuelta / pares;
      for (let x = sep / 2; x <= xMax; x += sep) {
        const s = Math.sin(k * x + fase);
        if (Math.abs(s) < 0.12) continue;
        const e = eje(x);
        const y1 = e + amp * s;
        const y2 = e - amp * s;
        const d = Math.sign(y2 - y1) * 2;
        ctx.globalAlpha = 0.25 + 0.6 * Math.abs(s);
        ctx.strokeStyle = SKY;
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, e - d);
        ctx.stroke();
        ctx.strokeStyle = MIST;
        ctx.beginPath();
        ctx.moveTo(x, e + d);
        ctx.lineTo(x, y2);
        ctx.stroke();
      }

      // adelante
      const frenteA = cintaPath(ya, 1, true);
      const frenteB = cintaPath(yb, -1, true);
      ctx.globalAlpha = 1;
      ctx.fillStyle = gA;
      ctx.fill(frenteA);
      ctx.fillStyle = gB;
      ctx.fill(frenteB);

      // brillo que recorre las hebras
      const c = ((t * 0.11) % 1.5) - 0.25;
      const brillo = ctx.createLinearGradient(0, 0, L, 0);
      const cl = (v: number) => Math.min(1, Math.max(0, v));
      brillo.addColorStop(cl(c - 0.12), "rgba(255,255,255,0)");
      brillo.addColorStop(cl(c), "rgba(255,255,255,0.85)");
      brillo.addColorStop(cl(c + 0.12), "rgba(255,255,255,0)");
      ctx.fillStyle = brillo;
      ctx.fill(frenteA);
      ctx.globalAlpha = 0.5;
      ctx.fill(frenteB);
      ctx.globalAlpha = 1;

      // etiquetas: van sobre los cruces más abiertos (sin(k·x + fase) = ±1) y viajan con el giro
      if (textos.length) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = `600 ${etiquetaTam}px ${fuente}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const alto = etiquetaTam * 1.75;
        const mIni = Math.ceil((fase - Math.PI / 2) / Math.PI);
        for (let m = mIni; ; m++) {
          const x = (Math.PI / 2 + m * Math.PI - fase) / k;
          if (x > xMax + 80) break;
          const borde = Math.min(1, Math.max(0, (xMax - x) / 60));
          if (borde <= 0) continue;
          const [sx, sy] = aPantalla(x, eje(x));
          const txt = textos[((m % textos.length) + textos.length) % textos.length];
          const ancho = ctx.measureText(txt).width + etiquetaTam * 1.4;
          ctx.globalAlpha = borde;
          ctx.fillStyle = TURQ;
          ctx.beginPath();
          ctx.roundRect(sx - ancho / 2, sy - alto / 2, ancho, alto, alto / 2);
          ctx.fill();
          ctx.fillStyle = INK;
          ctx.fillText(txt, sx, sy + 0.5);
        }
        ctx.globalAlpha = 1;
      }
    };

    const entrada = (ahora: number) => {
      if (quieto) return 1;
      if (!inicio) inicio = ahora;
      const u = Math.min(1, Math.max(0, (ahora - inicio - 300) / 1700));
      return 1 - Math.pow(1 - u, 3);
    };

    const cuadro = (ahora: number) => {
      const dt = ultimo ? Math.min(0.05, (ahora - ultimo) / 1000) : 0;
      ultimo = ahora;
      t += dt;
      dibujar(entrada(ahora));
      raf = visible ? requestAnimationFrame(cuadro) : 0;
    };

    medir();
    const ro = new ResizeObserver(() => {
      medir();
      if (quieto) dibujar(1);
    });
    ro.observe(cv);

    if (quieto) {
      dibujar(1);
      return () => ro.disconnect();
    }

    // arranca (y se dibuja la entrada) recién cuando aparece en pantalla
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        ultimo = 0;
        raf = requestAnimationFrame(cuadro);
      }
    });
    io.observe(cv);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [cinta, pares, velocidad, vueltaRel, ondula, vertical, clave, etiquetaTam]);

  return <canvas ref={ref} className={`block ${className}`} aria-hidden />;
}
