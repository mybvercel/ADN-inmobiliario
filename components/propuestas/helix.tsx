"use client";

import { useEffect, useRef } from "react";

/**
 * ADN de una inmobiliaria: doble hélice que gira.
 * Los nodos son casitas y los pares de bases son las etapas del trabajo de una oficina,
 * para que se lea «coaching inmobiliario» y no «laboratorio».
 */
export const ETAPAS = ["Captación", "Prelisting", "Tasación", "Seguimiento", "Cierre", "Equipo", "Liderazgo", "Procesos"];

type Props = {
  width?: number;
  height?: number;
  rungs?: number;
  turns?: number;
  /** color de cada hebra */
  a?: string;
  b?: string;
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
};

const SAMPLES = 160;
const r = (v: number) => Math.round(v * 100) / 100;

function geometry(t: number, w: number, h: number, rungs: number, turns: number) {
  const cx = w / 2;
  const amp = w * 0.36;
  const top = h * 0.04;
  const span = h * 0.92;
  const strand = (off: number) => {
    let front = "";
    let back = "";
    let prevFront: boolean | null = null;
    for (let i = 0; i <= SAMPLES; i++) {
      const k = i / SAMPLES;
      const ang = k * turns * Math.PI * 2 + t + off;
      const x = cx + amp * Math.sin(ang);
      const y = top + k * span;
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
    const x1 = cx + amp * Math.sin(ang);
    const x2 = cx - amp * Math.sin(ang);
    const y = top + k * span;
    return { x1: r(x1), x2: r(x2), y: r(y), z1: r(Math.cos(ang)), width: r(Math.abs(Math.sin(ang))) };
  });
  return { s1, s2, steps, cx };
}

const HOUSE = "M-5 1.5 0 -3.5 5 1.5V6H-5Z";

export function Helix({
  width = 260,
  height = 720,
  rungs = 16,
  turns = 2,
  a = "#3fa9f5",
  b = "#0a1f44",
  rung = "currentColor",
  labels = true,
  labelBg = "#ffffff",
  labelColor = "#0a1f44",
  speed = 18,
  strokeWidth = 3,
  className = "",
  houses = true,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const init = geometry(0, width, height, rungs, turns);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const svg = svgRef.current;
    if (!svg) return;
    const els: Record<string, Element> = {};
    svg.querySelectorAll("[data-k]").forEach((el) => {
      els[el.getAttribute("data-k")!] = el;
    });
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (((now - start) / 1000) * Math.PI * 2) / speed;
      const g = geometry(t, width, height, rungs, turns);
      els.s1f?.setAttribute("d", g.s1.front);
      els.s1b?.setAttribute("d", g.s1.back);
      els.s2f?.setAttribute("d", g.s2.front);
      els.s2b?.setAttribute("d", g.s2.back);
      g.steps.forEach((s, i) => {
        const line = els[`r${i}`];
        line?.setAttribute("x1", s.x1.toFixed(1));
        line?.setAttribute("x2", s.x2.toFixed(1));
        line?.setAttribute("opacity", (0.25 + 0.55 * s.width).toFixed(2));
        const n1 = els[`n1${i}`];
        const n2 = els[`n2${i}`];
        n1?.setAttribute("transform", `translate(${s.x1.toFixed(1)} ${s.y.toFixed(1)}) scale(${(0.8 + 0.35 * s.z1).toFixed(2)})`);
        n2?.setAttribute("transform", `translate(${s.x2.toFixed(1)} ${s.y.toFixed(1)}) scale(${(0.8 - 0.35 * s.z1).toFixed(2)})`);
        n1?.setAttribute("opacity", (0.55 + 0.45 * s.z1).toFixed(2));
        n2?.setAttribute("opacity", (0.55 - 0.45 * s.z1).toFixed(2));
        const lab = els[`l${i}`];
        lab?.setAttribute("opacity", Math.max(0, (s.width - 0.55) / 0.45).toFixed(2));
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [width, height, rungs, turns, speed]);

  return (
    <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden fill="none" style={{ color: rung }}>
      <path data-k={"s1b"} d={init.s1.back} stroke={a} strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.35} />
      <path data-k={"s2b"} d={init.s2.back} stroke={b} strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.35} />
      {init.steps.map((s, i) => (
        <line key={`r${i}`} data-k={`r${i}`} x1={s.x1} x2={s.x2} y1={s.y} y2={s.y} stroke="currentColor" strokeWidth={1.2} strokeDasharray="2 4" opacity={r(0.25 + 0.55 * s.width)} />
      ))}
      <path data-k={"s1f"} d={init.s1.front} stroke={a} strokeWidth={strokeWidth} strokeLinecap="round" />
      <path data-k={"s2f"} d={init.s2.front} stroke={b} strokeWidth={strokeWidth} strokeLinecap="round" />
      {houses &&
        init.steps.map((s, i) => (
          <g key={`n${i}`}>
            <path data-k={`n1${i}`} d={HOUSE} fill={a} transform={`translate(${s.x1} ${s.y}) scale(${r(0.8 + 0.35 * s.z1)})`} opacity={r(0.55 + 0.45 * s.z1)} />
            <path data-k={`n2${i}`} d={HOUSE} fill={b} transform={`translate(${s.x2} ${s.y}) scale(${r(0.8 - 0.35 * s.z1)})`} opacity={r(0.55 - 0.45 * s.z1)} />
          </g>
        ))}
      {labels &&
        init.steps.map((s, i) => {
          const txt = ETAPAS[i % ETAPAS.length];
          const w = r(txt.length * 6.4 + 18);
          return (
            <g key={`l${i}`} data-k={`l${i}`} opacity={r(Math.max(0, (s.width - 0.55) / 0.45))} transform={`translate(${init.cx} ${s.y})`}>
              <rect x={-w / 2} y={-10} width={w} height={20} rx={10} fill={labelBg} />
              <text textAnchor="middle" y={4} fontSize={11} fontWeight={600} fill={labelColor} style={{ fontFamily: "inherit" }}>
                {txt}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
