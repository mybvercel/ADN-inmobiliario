"use client";

import { useEffect, useRef, useState } from "react";

type Punto = { dia: string; n: number; antes: number };
const corto = (d: string) => `${Number(d.slice(8))}/${Number(d.slice(5, 7))}`;
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function techo(max: number) {
  if (max <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 5, 8, 10].map((m) => m * p).find((v) => v >= max)!;
}

/** Visitantes por día contra el período anterior. Se recorre con el mouse, el dedo o las flechas. */
export function Linea({ datos }: { datos: Punto[] }) {
  const caja = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(680);
  const [i, setI] = useState<number | null>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    if (caja.current) ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);

  const h = 240, izq = 34, der = 8, arr = 12, aba = 26;
  const max = techo(Math.max(...datos.map((d) => Math.max(d.n, d.antes))));
  const x = (k: number) => izq + (k * (w - izq - der)) / Math.max(1, datos.length - 1);
  const y = (v: number) => arr + (1 - v / max) * (h - arr - aba);
  const camino = (k: "n" | "antes") => datos.map((d, j) => `${j ? "L" : "M"}${x(j).toFixed(1)} ${y(d[k]).toFixed(1)}`).join("");
  const cada = Math.ceil(datos.length / Math.max(2, Math.floor(w / 90)));
  const hayAntes = datos.some((d) => d.antes > 0);
  const elegir = (cx: number) => {
    const r = caja.current!.getBoundingClientRect();
    setI(Math.max(0, Math.min(datos.length - 1, Math.round(((cx - r.left - izq) / (w - izq - der)) * (datos.length - 1)))));
  };
  const s = i === null ? null : datos[i];

  return (
    <div>
      {hayAntes && (
        <div className="mb-3 flex gap-5 text-[13px] text-muted">
          <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-sky-deep" /> Este período</span>
          <span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-[#8a99a8]" /> Período anterior</span>
        </div>
      )}
      <div
        ref={caja} tabIndex={0} role="group" aria-label="Visitantes por día. Usá las flechas para recorrerlo."
        className="relative touch-pan-y rounded-[6px]"
        onPointerMove={(e) => elegir(e.clientX)} onPointerDown={(e) => elegir(e.clientX)} onPointerLeave={() => setI(null)} onBlur={() => setI(null)}
        onKeyDown={(e) => {
          const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!paso) return;
          e.preventDefault();
          setI((v) => Math.max(0, Math.min(datos.length - 1, (v ?? datos.length - 1) + (v === null ? 0 : paso))));
        }}
      >
        <svg width={w} height={h} className="block max-w-full" aria-hidden>
          {[0, max / 2, max].map((v) => (
            <g key={v}>
              <line x1={izq} x2={w - der} y1={y(v)} y2={y(v)} stroke="#e3eaf0" />
              <text x={izq - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="#4b5a6a">{v}</text>
            </g>
          ))}
          {datos.map((d, j) => (j % cada === 0 && x(j) < w - 56 ? <text key={d.dia} x={x(j)} y={h - 6} textAnchor={j === 0 ? "start" : "middle"} fontSize="12" fill="#4b5a6a">{corto(d.dia)}</text> : null))}
          <text x={w - der} y={h - 6} textAnchor="end" fontSize="12" fill="#4b5a6a">Hoy</text>
          {hayAntes && <path d={camino("antes")} fill="none" stroke="#8a99a8" strokeWidth="2" strokeDasharray="4 5" />}
          <path d={camino("n")} fill="none" stroke="#0b67ad" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {s && i !== null && (
            <>
              <line x1={x(i)} x2={x(i)} y1={arr} y2={h - aba} stroke="#0b2540" strokeOpacity="0.25" />
              <circle cx={x(i)} cy={y(s.n)} r="5" fill="#0b67ad" stroke="#fff" strokeWidth="2" />
            </>
          )}
        </svg>
        {s && i !== null && (
          <div role="status" className="pointer-events-none absolute top-1 z-10 w-max rounded-[8px] bg-ink px-3 py-2 text-[13px] text-white" style={x(i) > w / 2 ? { right: w - x(i) + 10 } : { left: x(i) + 10 }}>
            <p className="text-mist">{i === datos.length - 1 ? "hoy, hasta ahora" : `${DIAS[new Date(`${s.dia}T12:00:00`).getDay()]} ${corto(s.dia)}`}</p>
            <p className="font-semibold">{s.n} {s.n === 1 ? "visitante" : "visitantes"}</p>
            {hayAntes && <p className="text-mist">Antes: {s.antes}</p>}
          </div>
        )}
      </div>
      <details className="mt-3 text-[13px]">
        <summary className="w-fit cursor-pointer text-muted hover:text-ink">Ver como tabla</summary>
        <div className="mt-2 max-h-56 overflow-y-auto">
          <table className="w-full text-left tabular-nums">
            <thead><tr className="text-muted"><th className="py-1 font-medium">Día</th><th className="font-medium">Visitantes</th><th className="font-medium">Período anterior</th></tr></thead>
            <tbody>{datos.map((d) => <tr key={d.dia} className="border-t border-line"><td className="py-1">{corto(d.dia)}</td><td>{d.n}</td><td>{d.antes}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/** Días y horas con más visitas: una sola escala de color, de claro a oscuro. */
export function Horarios({ datos }: { datos: { d: number; h: number; n: number }[] }) {
  const m = new Map(datos.map((x) => [`${x.d}-${x.h}`, x.n]));
  const max = Math.max(...datos.map((x) => x.n), 1);
  const [sel, setSel] = useState<string | null>(null);
  const dias = [1, 2, 3, 4, 5, 6, 0];
  const color = (n: number) => (n ? `color-mix(in oklab, #0b67ad ${Math.round(18 + (n / max) * 82)}%, #e9eff4)` : "#eef3f7");
  return (
    <div>
      <div className="grid grid-cols-[2.2rem_repeat(24,minmax(0,1fr))] gap-[2px]" onPointerLeave={() => setSel(null)}>
        {dias.map((d) => (
          <div key={d} className="contents">
            <span className="self-center text-[12px] text-muted">{DIAS[d].slice(0, 3)}</span>
            {Array.from({ length: 24 }, (_, h) => {
              const n = m.get(`${d}-${h}`) ?? 0;
              return <span key={h} onPointerEnter={() => setSel(`${DIAS[d]} de ${h} a ${h + 1} h: ${n} ${n === 1 ? "visita" : "visitas"}`)} className="h-6 rounded-[3px] hover:outline-2 hover:outline-ink" style={{ background: color(n) }} />;
            })}
          </div>
        ))}
        <span />
        {Array.from({ length: 24 }, (_, h) => <span key={h} className="text-[11px] whitespace-nowrap text-muted">{h % 6 === 0 ? `${h} h` : ""}</span>)}
      </div>
      <p role="status" className="mt-2 min-h-5 text-[13px] text-muted">{sel ?? `Más oscuro, más visitas. El horario más fuerte tuvo ${max}.`}</p>
    </div>
  );
}
