"use client";

import { useEffect, useId, useRef } from "react";
import { ETAPAS } from "@/components/adn-vivo";

/**
 * ADN de una inmobiliaria: doble hélice que gira.
 * Los nodos son casitas y los pares de bases son las etapas del trabajo de una oficina,
 * para que se lea «coaching inmobiliario» y no «laboratorio».
 */

type Props = {
  width?: number;
  height?: number;
  rungs?: number;
  turns?: number;
  /** color de cada hebra; con aTo / bTo la hebra va en degradé */
  a?: string;
  b?: string;
  aTo?: string;
  bTo?: string;
  rung?: string;
  /** etiquetas en los peldaños */
  labels?: boolean;
  labelBg?: string;
  labelColor?: string;
  /** segundos por vuelta */
  speed?: number;
  strokeWidth?: number;
  className?: string;
  houses?: boolean;
  /** la hélice corre de izquierda a derecha en lugar de arriba abajo */
  horizontal?: boolean;
  labelSize?: number;
};

const r = (v: number) => Math.round(v * 100) / 100;
const suave = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x * x * (3 - 2 * x);
};

/** Calcula la hélice sobre un eje (largo) y la proyecta en x/y; en horizontal el eje es x. */
function geometry(t: number, w: number, h: number, rungs: number, turns: number, horizontal: boolean) {
  const across = horizontal ? h : w;
  const along = horizontal ? w : h;
  const samples = Math.max(160, Math.round(along / 5));
  const cx = across / 2;
  const amp = across * 0.36;
  // en horizontal la hélice sale de los bordes, para que cruce la pantalla de lado a lado
  const top = horizontal ? -along * 0.02 : along * 0.04;
  const span = horizontal ? along * 1.04 : along * 0.92;
  const xy = (c: number, p: number) => (horizontal ? [p, c] : [c, p]);
  const strand = (off: number) => {
    let front = "";
    let back = "";
    let prevFront: boolean | null = null;
    for (let i = 0; i <= samples; i++) {
      const k = i / samples;
      const ang = k * turns * Math.PI * 2 + t + off;
      const [x, y] = xy(cx + amp * Math.sin(ang), top + k * span);
      const isFront = Math.cos(ang) >= 0;
      const p = `${x.toFixed(1)} ${y.toFixed(1)}`;
      if (isFront) front += prevFront === true ? ` L${p}` : ` M${p}`;
      else back += prevFront === false ? ` L${p}` : ` M${p}`;
      prevFront = isFront;
    }
    return { front, back };
  };
  const s1 = strand(0);
  const s2 = strand(Math.PI);
  const steps = Array.from({ length: rungs }, (_, i) => {
    const k = (i + 0.5) / rungs;
    const ang = k * turns * Math.PI * 2 + t;
    const pos = top + k * span;
    const [ax, ay] = xy(cx + amp * Math.sin(ang), pos);
    const [bx, by] = xy(cx - amp * Math.sin(ang), pos);
    const [mx, my] = xy(cx, pos);
    return { ax: r(ax), ay: r(ay), bx: r(bx), by: r(by), mx: r(mx), my: r(my), z1: r(Math.cos(ang)), width: r(Math.abs(Math.sin(ang))) };
  });
  return { s1, s2, steps };
}

const HOUSE = "M-5 1.5 0 -3.5 5 1.5V6H-5Z";
const labelOpacity = (width: number) => suave((width - 0.6) / 0.32);

export function Helix({
  width = 260,
  height = 720,
  rungs = 16,
  turns = 2,
  a = "#3fa9f5",
  b = "#0a1f44",
  aTo,
  bTo,
  rung = "currentColor",
  labels = true,
  labelBg = "#ffffff",
  labelColor = "#0a1f44",
  speed = 18,
  strokeWidth = 3,
  className = "",
  houses = true,
  horizontal = false,
  labelSize = 11,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/:/g, "");
  const init = geometry(0, width, height, rungs, turns, horizontal);
  const houseScale = strokeWidth / 3;
  const strokeA = aTo ? `url(#${uid}-a)` : a;
  const strokeB = bTo ? `url(#${uid}-b)` : b;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const svg = svgRef.current;
    if (!svg) return;
    const els: Record<string, Element> = {};
    svg.querySelectorAll("[data-k]").forEach((el) => {
      els[el.getAttribute("data-k")!] = el;
    });
    let raf = 0;
    let fase = 0;
    let antes = 0;
    const tick = (now: number) => {
      // el tiempo avanza con el reloj real, así no salta si el navegador se atrasa un cuadro
      fase += (Math.min(now - (antes || now), 50) / 1000) * ((Math.PI * 2) / speed);
      antes = now;
      const g = geometry(fase, width, height, rungs, turns, horizontal);
      els.s1f?.setAttribute("d", g.s1.front);
      els.s1b?.setAttribute("d", g.s1.back);
      els.s2f?.setAttribute("d", g.s2.front);
      els.s2b?.setAttribute("d", g.s2.back);
      g.steps.forEach((s, i) => {
        const line = els[`r${i}`];
        line?.setAttribute("x1", s.ax.toFixed(1));
        line?.setAttribute("y1", s.ay.toFixed(1));
        line?.setAttribute("x2", s.bx.toFixed(1));
        line?.setAttribute("y2", s.by.toFixed(1));
        line?.setAttribute("opacity", (0.12 + 0.5 * s.width).toFixed(2));
        const n1 = els[`n1${i}`];
        const n2 = els[`n2${i}`];
        n1?.setAttribute("transform", `translate(${s.ax.toFixed(1)} ${s.ay.toFixed(1)}) scale(${((0.8 + 0.35 * s.z1) * houseScale).toFixed(2)})`);
        n2?.setAttribute("transform", `translate(${s.bx.toFixed(1)} ${s.by.toFixed(1)}) scale(${((0.8 - 0.35 * s.z1) * houseScale).toFixed(2)})`);
        n1?.setAttribute("opacity", (0.55 + 0.45 * s.z1).toFixed(2));
        n2?.setAttribute("opacity", (0.55 - 0.45 * s.z1).toFixed(2));
        const lab = els[`l${i}`];
        if (lab) {
          const o = labelOpacity(s.width);
          lab.setAttribute("opacity", o.toFixed(3));
          lab.setAttribute("transform", `translate(${s.mx} ${s.my}) scale(${(0.86 + 0.14 * o).toFixed(3)})`);
        }
      });
      raf = requestAnimationFrame(tick);
    };
    // sólo gira mientras se ve en pantalla
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        antes = 0;
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(svg);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [width, height, rungs, turns, speed, horizontal, houseScale]);

  const [gx2, gy2] = horizontal ? [width, 0] : [0, height];

  return (
    <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden fill="none" style={{ color: rung }}>
      {(aTo || bTo) && (
        <defs>
          {aTo && (
            <linearGradient id={`${uid}-a`} x1="0" y1="0" x2={gx2} y2={gy2} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={a} />
              <stop offset="1" stopColor={aTo} />
            </linearGradient>
          )}
          {bTo && (
            <linearGradient id={`${uid}-b`} x1="0" y1="0" x2={gx2} y2={gy2} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={b} />
              <stop offset="1" stopColor={bTo} />
            </linearGradient>
          )}
        </defs>
      )}
      <path data-k="s1b" d={init.s1.back} stroke={strokeA} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.3} />
      <path data-k="s2b" d={init.s2.back} stroke={strokeB} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" opacity={0.3} />
      {init.steps.map((s, i) => (
        <line key={`r${i}`} data-k={`r${i}`} x1={s.ax} x2={s.bx} y1={s.ay} y2={s.by} stroke="currentColor" strokeWidth={Math.max(1.2, strokeWidth * 0.4)} strokeLinecap="round" opacity={r(0.12 + 0.5 * s.width)} />
      ))}
      <path data-k="s1f" d={init.s1.front} stroke={strokeA} strokeWidth={strokeWidth} strokeLinecap="round" />
      <path data-k="s2f" d={init.s2.front} stroke={strokeB} strokeWidth={strokeWidth} strokeLinecap="round" />
      {houses &&
        init.steps.map((s, i) => (
          <g key={`n${i}`}>
            <path data-k={`n1${i}`} d={HOUSE} fill={aTo ?? a} transform={`translate(${s.ax} ${s.ay}) scale(${r((0.8 + 0.35 * s.z1) * houseScale)})`} opacity={r(0.55 + 0.45 * s.z1)} />
            <path data-k={`n2${i}`} d={HOUSE} fill={b} transform={`translate(${s.bx} ${s.by}) scale(${r((0.8 - 0.35 * s.z1) * houseScale)})`} opacity={r(0.55 - 0.45 * s.z1)} />
          </g>
        ))}
      {labels &&
        init.steps.map((s, i) => {
          const txt = ETAPAS[i % ETAPAS.length];
          const k = labelSize / 11;
          const w = r((txt.length * 6.4 + 18) * k);
          const lh = r(20 * k);
          const o = labelOpacity(s.width);
          return (
            <g key={`l${i}`} data-k={`l${i}`} opacity={r(o)} transform={`translate(${s.mx} ${s.my}) scale(${r(0.86 + 0.14 * o)})`}>
              <rect x={-w / 2} y={-lh / 2} width={w} height={lh} rx={lh / 2} fill={labelBg} />
              <text textAnchor="middle" y={r(4 * k)} fontSize={labelSize} fontWeight={600} fill={labelColor} style={{ fontFamily: "inherit" }}>
                {txt}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
