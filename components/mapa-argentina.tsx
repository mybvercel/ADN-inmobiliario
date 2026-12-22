"use client";

import { useEffect, useState } from "react";

/* Contorno simplificado (lon, lat). Alcanza para dibujar el país con puntos. */
type P = [number, number];
const CONTINENTE: P[] = [
  [-67.2, -22.8], [-66.7, -22.2], [-66.2, -21.8], [-65.6, -22.1], [-64.6, -22.3], [-64.3, -22.8], [-64.0, -22.0], [-62.8, -22.0], [-62.3, -22.5], [-61.0, -23.6],
  [-60.0, -24.0], [-59.0, -24.7], [-57.7, -25.3], [-58.2, -26.2], [-58.6, -27.3], [-57.6, -27.3], [-56.4, -27.5], [-55.9, -27.35], [-55.4, -27.0], [-54.8, -26.5],
  [-54.6, -25.6], [-53.9, -25.6], [-53.65, -26.3], [-53.8, -27.15], [-54.8, -27.6], [-55.7, -28.2], [-56.4, -29.0], [-57.6, -30.2], [-57.9, -31.0], [-58.1, -32.0],
  [-58.2, -33.0], [-58.4, -33.9], [-58.4, -34.6], [-57.15, -35.4], [-57.35, -36.0], [-56.7, -36.35], [-56.7, -37.0], [-57.55, -38.05], [-58.7, -38.6], [-60.0, -38.9],
  [-61.2, -38.95], [-62.3, -38.8], [-62.1, -39.4], [-62.3, -40.6], [-63.0, -41.1], [-65.0, -40.75], [-65.1, -41.6], [-65.0, -42.1], [-64.3, -42.4], [-63.6, -42.4],
  [-63.7, -42.8], [-65.0, -42.9], [-65.0, -43.3], [-65.3, -44.2], [-65.6, -45.0], [-67.1, -45.2], [-67.5, -45.9], [-67.6, -46.4], [-66.8, -47.0], [-65.9, -47.2],
  [-65.8, -47.9], [-67.0, -48.8], [-67.8, -49.9], [-68.6, -50.2], [-69.0, -51.0], [-69.2, -51.6], [-68.4, -52.35], [-70.0, -52.0], [-71.9, -52.0], [-72.4, -51.5],
  [-72.3, -50.7], [-73.2, -50.3], [-73.5, -49.3], [-72.6, -48.8], [-72.3, -47.8], [-71.8, -46.8], [-71.6, -45.6], [-71.4, -44.8], [-72.1, -44.2], [-71.7, -43.2],
  [-72.1, -42.2], [-71.8, -41.1], [-71.7, -40.0], [-71.4, -38.9], [-71.0, -38.0], [-71.1, -36.7], [-70.4, -36.1], [-70.5, -35.2], [-69.9, -34.2], [-70.1, -33.2],
  [-70.0, -32.6], [-70.4, -31.8], [-70.5, -31.0], [-69.9, -30.2], [-70.0, -29.3], [-69.6, -28.4], [-69.1, -27.6], [-68.6, -27.0], [-68.3, -26.2], [-68.6, -25.2],
  [-68.4, -24.5], [-67.3, -24.0], [-67.0, -23.0],
];
const ISLAS: P[][] = [
  // Tierra del Fuego
  [[-68.6, -52.65], [-68.2, -53.1], [-67.5, -53.9], [-66.4, -54.5], [-65.1, -54.65], [-65.2, -55.0], [-66.8, -55.1], [-68.6, -54.95]],
  // Malvinas
  [[-61.4, -51.3], [-60.0, -51.15], [-59.4, -51.6], [-60.2, -52.25], [-61.1, -51.95]],
  [[-59.2, -51.4], [-58.0, -51.25], [-57.65, -51.7], [-58.5, -52.0], [-59.2, -52.35], [-59.4, -51.9]],
];

const ESCALA = 20;
const r = (n: number) => Math.round(n * 10) / 10;
const xy = ([lon, lat]: P): P => [r((lon + 73.6) * 0.788 * ESCALA), r((-21.8 - lat) * ESCALA)];

function adentro([x, y]: P, poly: P[]) {
  let dentro = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

/** Puntos de la trama que caen dentro del país. */
const PUNTOS: P[] = (() => {
  const polys = [CONTINENTE, ...ISLAS].map((p) => p.map(xy));
  const out: P[] = [];
  const paso = 7.4;
  for (let fila = 0, y = 3; y < 670; fila++, y += paso * 0.866) {
    for (let x = fila % 2 ? paso / 2 : 0; x < 320; x += paso) {
      if (polys.some((p) => adentro([x, y], p))) out.push([r(x), r(y)]);
    }
  }
  return out;
})();

const BA = xy([-58.45, -34.62]);

/** Capitales de las 23 provincias. */
const PROVINCIAS = (
  [
    ["Jujuy", -65.3, -24.19], ["Salta", -65.41, -24.79], ["Formosa", -58.18, -26.18], ["Tucumán", -65.22, -26.82], ["Misiones", -55.9, -27.37], ["Chaco", -59.3, -27.3],
    ["Corrientes", -58.6, -27.9], ["Santiago del Estero", -64.26, -27.79], ["Catamarca", -65.78, -28.47], ["La Rioja", -66.86, -29.41], ["Córdoba", -64.19, -31.42],
    ["San Juan", -68.52, -31.54], ["Santa Fe", -60.7, -31.45], ["Entre Ríos", -60.3, -31.9], ["Mendoza", -68.85, -32.89], ["San Luis", -66.34, -33.3],
    ["Buenos Aires", -59.9, -36.6], ["La Pampa", -64.29, -36.62], ["Neuquén", -68.06, -38.95], ["Río Negro", -63.4, -40.6], ["Chubut", -65.3, -43.3],
    ["Santa Cruz", -69.22, -51.4], ["Tierra del Fuego", -67.9, -54.3],
  ] as [string, number, number][]
).map(([nombre, lon, lat]) => ({ nombre, p: xy([lon, lat]) }));

/** Curva desde Buenos Aires hasta cada provincia. */
function arco([x, y]: P) {
  const [bx, by] = BA;
  const mx = (bx + x) / 2;
  const my = (by + y) / 2;
  const dx = x - bx;
  const dy = y - by;
  return `M${bx},${by} Q${r(mx + dy * 0.18)},${r(my - dx * 0.18)} ${x},${y}`;
}

export function MapaArgentina() {
  const [activa, setActiva] = useState(10); // Córdoba
  const [fija, setFija] = useState(false);

  useEffect(() => {
    if (fija) return;
    const t = setInterval(() => setActiva((a) => (a + 7) % PROVINCIAS.length), 2400);
    return () => clearInterval(t);
  }, [fija]);

  const sel = PROVINCIAS[activa];
  const [sx, sy] = sel.p;
  // La etiqueta va hacia el lado con más lugar.
  const aLaDerecha = sx < 130;
  const ancho = r(sel.nombre.length * 13 + 34);

  return (
    <div className="mapa flex flex-col items-center">
      <svg viewBox="-14 -12 348 694" className="h-[clamp(336px,calc(100svh-250px),620px)] max-w-full overflow-visible" role="img" aria-label="Mapa de Argentina: ADN Inmobiliario acompaña inmobiliarias de las 23 provincias y CABA">
        {PUNTOS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={2.3} className="fill-ink/30" />
        ))}

        {PROVINCIAS.map((v, i) => (
          <path key={v.nombre} d={arco(v.p)} className={`fill-none stroke-sky transition-opacity duration-500 ${i === activa ? "opacity-0" : "opacity-30"}`} strokeWidth={1} />
        ))}
        <path key={sel.nombre} d={arco(sel.p)} pathLength={1} className="mapa-arco fill-none stroke-sky-deep" strokeWidth={2.5} strokeLinecap="round" />

        {PROVINCIAS.map((v, i) => (
          <g
            key={v.nombre}
            onPointerEnter={() => {
              setActiva(i);
              setFija(true);
            }}
            onPointerLeave={() => setFija(false)}
            className="cursor-pointer"
          >
            <circle cx={v.p[0]} cy={v.p[1]} r={13} fill="transparent" />
            <circle cx={v.p[0]} cy={v.p[1]} r={i === activa ? 10 : 6} className="fill-turq stroke-ink transition-[r] duration-300" strokeWidth={1.5} />
          </g>
        ))}

        {/* Casa central: CABA y GBA */}
        <circle cx={BA[0]} cy={BA[1]} r={20} className="mapa-pulso fill-turq" />
        <circle cx={BA[0]} cy={BA[1]} r={23} className="fill-ink stroke-white" strokeWidth={2.5} />
        <text x={BA[0]} y={BA[1] + 5.5} textAnchor="middle" className="fill-turq text-[15px] font-bold">
          ADN
        </text>

        <g key={`et-${sel.nombre}`} className="mapa-etiqueta" pointerEvents="none">
          <rect x={aLaDerecha ? sx + 16 : sx - 16 - ancho} y={sy - 21} width={ancho} height={42} rx={21} className="fill-ink" />
          <text x={aLaDerecha ? sx + 16 + ancho / 2 : sx - 16 - ancho / 2} y={sy + 7.5} textAnchor="middle" className="fill-white text-[22px] font-semibold">
            {sel.nombre}
          </text>
        </g>
      </svg>
    </div>
  );
}
