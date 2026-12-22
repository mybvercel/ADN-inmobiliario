/**
 * Hélice horizontal leída como un proceso: las hebras se cruzan exactamente en cada etapa
 * del ciclo comercial y una luz recorre las hebras de izquierda a derecha (el trabajo avanzando).
 * Sin JS: geometría fija calculada en el servidor y animación por CSS (.flow en globals.css).
 */
export const ETAPAS_CICLO = ["Captación", "Prelisting", "Tasación", "Seguimiento", "Cierre"];

const W = 1200;
const H = 260;
const C = H / 2;
const A = 88;
const PAD = W / 10; // cruces en 10 %, 30 %, 50 %, 70 % y 90 % del ancho
const r = (v: number) => Math.round(v * 10) / 10;

function yAt(x: number, step: number, sign: number) {
  return C + sign * A * Math.sin((Math.PI * (x - PAD)) / step);
}

function seg(x0: number, x1: number, step: number, sign: number) {
  const n = 40;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    d += `${i ? "L" : "M"}${r(x)} ${r(yAt(x, step, sign))}`;
  }
  return d;
}

const HOUSE = "M-9 2 0 -7 9 2V10H-9Z";

export function HelixRibbon({ a = "#0a1f44", b = "#c99a2e", bg = "#f5f3ee", className = "" }: { a?: string; b?: string; bg?: string; className?: string }) {
  const n = ETAPAS_CICLO.length;
  const step = (W - 2 * PAD) / (n - 1);
  // tramos entre cruces (más uno a cada borde), alternando qué hebra pasa adelante
  const bounds = [0, ...Array.from({ length: n }, (_, i) => PAD + i * step), W];
  const tramos = bounds.slice(0, -1).map((x0, i) => ({ x0, x1: bounds[i + 1], frontA: i % 2 === 0 }));
  const peldaños: { x: number; y1: number; y2: number; o: number }[] = [];
  for (let x = 6; x < W; x += step / 7) {
    const s = Math.sin((Math.PI * (x - PAD)) / step);
    if (Math.abs(s) < 0.25) continue;
    peldaños.push({ x: r(x), y1: r(C - A * s * 0.94), y2: r(C + A * s * 0.94), o: r(0.2 + 0.45 * Math.abs(s)) });
  }
  const full = (sign: number) => seg(0, W, step, sign);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} fill="none" aria-hidden>
      {peldaños.map((p) => (
        <line key={p.x} x1={p.x} x2={p.x} y1={p.y1} y2={p.y2} stroke={a} strokeWidth={1.4} opacity={p.o} />
      ))}
      {tramos.map((t, i) => {
        const back = t.frontA ? -1 : 1;
        const front = -back;
        return (
          <g key={i}>
            <path d={seg(t.x0, t.x1, step, back)} stroke={back === 1 ? a : b} strokeWidth={7} strokeLinecap="round" opacity={0.55} />
            <path d={seg(t.x0, t.x1, step, front)} stroke={bg} strokeWidth={15} strokeLinecap="round" />
            <path d={seg(t.x0, t.x1, step, front)} stroke={front === 1 ? a : b} strokeWidth={7} strokeLinecap="round" />
          </g>
        );
      })}
      <path d={full(1)} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" pathLength={1000} strokeDasharray="70 930" className="flow" opacity={0.9} />
      <path d={full(-1)} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" pathLength={1000} strokeDasharray="70 930" className="flow" style={{ animationDelay: "-3s" }} opacity={0.9} />
      {ETAPAS_CICLO.map((e, i) => (
        <g key={e} transform={`translate(${r(PAD + i * step)} ${C})`}>
          <circle r={30} fill={bg} />
          <circle r={24} fill={i === n - 1 ? b : a} />
          <path d={HOUSE} fill={bg} />
        </g>
      ))}
    </svg>
  );
}
