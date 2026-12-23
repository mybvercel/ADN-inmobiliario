"use client";

import { useEffect, useRef } from "react";

// Figuras 3D low-poly (estilo «polygon») para decorar: casa, edificio, llave y ADN.
// Motor mínimo propio en canvas: caras planas con luz direccional, orden por profundidad y giro lento.
// Sin librerías: pesa casi nada y no frena la página.

type V3 = [number, number, number];
type Cara = { i: number[]; c: string; ref: V3 };
type Malla = { v: V3[]; f: Cara[] };

const TURQ = "#2fd3c5";
const SKY = "#49b4ec";
const INK = "#0b2540";
const INK2 = "#12355a";
const BLANCO = "#f7fafc";
const MIST = "#a8bed3";

function nueva(): Malla {
  return { v: [], f: [] };
}

function agregar(m: Malla, verts: V3[], caras: number[][], c: string | string[], ref: V3) {
  const base = m.v.length;
  m.v.push(...verts);
  caras.forEach((cara, k) => m.f.push({ i: cara.map((n) => n + base), c: Array.isArray(c) ? c[k] : c, ref }));
}

function caja(m: Malla, [cx, cy, cz]: V3, [sx, sy, sz]: V3, c: string | string[]) {
  const x = sx / 2, y = sy / 2, z = sz / 2;
  const v: V3[] = [
    [cx - x, cy - y, cz - z], [cx + x, cy - y, cz - z], [cx + x, cy + y, cz - z], [cx - x, cy + y, cz - z],
    [cx - x, cy - y, cz + z], [cx + x, cy - y, cz + z], [cx + x, cy + y, cz + z], [cx - x, cy + y, cz + z],
  ];
  // atrás, adelante, izquierda, derecha, arriba, abajo
  agregar(m, v, [[0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [3, 7, 6, 2], [0, 1, 5, 4]], c, [cx, cy, cz]);
}

function techo(m: Malla, h0: number, a: number, d: number, alto: number, c: string, lado: string) {
  const v: V3[] = [[-a, h0, -d], [a, h0, -d], [a, h0, d], [-a, h0, d], [-a, h0 + alto, 0], [a, h0 + alto, 0]];
  agregar(m, v, [[0, 1, 5, 4], [3, 4, 5, 2], [0, 4, 3], [1, 2, 5], [0, 3, 2, 1]], [c, c, lado, lado, c], [0, h0 + alto / 3, 0]);
}

function esfera(m: Malla, [cx, cy, cz]: V3, r: number, c: string, lat = 3, lon = 6) {
  const v: V3[] = [[cx, cy + r, cz]];
  for (let i = 1; i < lat; i++) {
    const t = (Math.PI * i) / lat;
    for (let j = 0; j < lon; j++) {
      const p = (Math.PI * 2 * j) / lon + (i % 2) * (Math.PI / lon);
      v.push([cx + r * Math.sin(t) * Math.cos(p), cy + r * Math.cos(t), cz + r * Math.sin(t) * Math.sin(p)]);
    }
  }
  v.push([cx, cy - r, cz]);
  const sur = v.length - 1;
  const anillo = (i: number, j: number) => 1 + (i - 1) * lon + ((j + lon) % lon);
  const caras: number[][] = [];
  for (let j = 0; j < lon; j++) caras.push([0, anillo(1, j + 1), anillo(1, j)]);
  for (let i = 1; i < lat - 1; i++)
    for (let j = 0; j < lon; j++) {
      caras.push([anillo(i, j), anillo(i, j + 1), anillo(i + 1, j + 1)]);
      caras.push([anillo(i, j), anillo(i + 1, j + 1), anillo(i + 1, j)]);
    }
  for (let j = 0; j < lon; j++) caras.push([sur, anillo(lat - 1, j), anillo(lat - 1, j + 1)]);
  agregar(m, v, caras, c, [cx, cy, cz]);
}

function cilindro(m: Malla, a: V3, b: V3, r: number, c: string, lados = 6) {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(...d);
  const u: V3 = [d[0] / len, d[1] / len, d[2] / len];
  const aux: V3 = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const p = norm(cruz(u, aux));
  const q = cruz(u, p);
  const v: V3[] = [];
  for (const o of [a, b])
    for (let k = 0; k < lados; k++) {
      const t = (Math.PI * 2 * k) / lados;
      const cs = Math.cos(t) * r, sn = Math.sin(t) * r;
      v.push([o[0] + p[0] * cs + q[0] * sn, o[1] + p[1] * cs + q[1] * sn, o[2] + p[2] * cs + q[2] * sn]);
    }
  const caras: number[][] = [];
  for (let k = 0; k < lados; k++) caras.push([k, (k + 1) % lados, lados + ((k + 1) % lados), lados + k]);
  caras.push([...Array(lados).keys()]);
  caras.push([...Array(lados).keys()].map((k) => lados + k));
  agregar(m, v, caras, c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
}

function toro(m: Malla, [cx, cy, cz]: V3, R: number, r: number, c: string, su = 10, sv = 5) {
  // anillo en el plano XY; cada cara se orienta desde el centro del tubo
  for (let i = 0; i < su; i++) {
    const u0 = (Math.PI * 2 * i) / su, u1 = (Math.PI * 2 * (i + 1)) / su, um = (u0 + u1) / 2;
    const ref: V3 = [cx + R * Math.cos(um), cy + R * Math.sin(um), cz];
    const pt = (u: number, w: number): V3 => [cx + (R + r * Math.cos(w)) * Math.cos(u), cy + (R + r * Math.cos(w)) * Math.sin(u), cz + r * Math.sin(w)];
    for (let j = 0; j < sv; j++) {
      const w0 = (Math.PI * 2 * j) / sv, w1 = (Math.PI * 2 * (j + 1)) / sv;
      agregar(m, [pt(u0, w0), pt(u1, w0), pt(u1, w1), pt(u0, w1)], [[0, 1, 2, 3]], c, ref);
    }
  }
}

function cruz(a: V3, b: V3): V3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function norm(a: V3): V3 {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

const MALLAS: Record<Tipo, () => Malla> = {
  casa: () => {
    const m = nueva();
    caja(m, [0, -0.3, 0], [1.4, 0.95, 1.1], BLANCO);
    techo(m, 0.17, 0.86, 0.7, 0.62, TURQ, BLANCO);
    caja(m, [0.42, 0.62, -0.22], [0.2, 0.5, 0.2], INK);
    caja(m, [0, -0.5, 0.56], [0.3, 0.55, 0.04], INK);
    caja(m, [-0.42, -0.22, 0.56], [0.26, 0.26, 0.03], SKY);
    caja(m, [0.42, -0.22, 0.56], [0.26, 0.26, 0.03], SKY);
    caja(m, [0.71, -0.25, 0], [0.03, 0.26, 0.3], SKY);
    caja(m, [-0.71, -0.25, 0], [0.03, 0.26, 0.3], SKY);
    caja(m, [0, -0.25, -0.56], [0.26, 0.26, 0.03], SKY);
    return m;
  },
  edificio: () => {
    const m = nueva();
    caja(m, [0, -0.15, 0], [0.85, 1.9, 0.85], BLANCO);
    caja(m, [0, 0.92, 0], [0.55, 0.24, 0.55], SKY);
    caja(m, [0, -1.13, 0], [1.05, 0.08, 1.05], INK2);
    for (const fy of [-0.75, -0.42, -0.09, 0.24, 0.57])
      for (const k of [-0.22, 0.22]) {
        caja(m, [k, fy, 0.435], [0.2, 0.2, 0.02], INK2);
        caja(m, [k, fy, -0.435], [0.2, 0.2, 0.02], INK2);
        caja(m, [0.435, fy, k], [0.02, 0.2, 0.2], INK2);
        caja(m, [-0.435, fy, k], [0.02, 0.2, 0.2], INK2);
      }
    return m;
  },
  llave: () => {
    const m = nueva();
    toro(m, [-0.62, 0, 0], 0.4, 0.13, SKY);
    caja(m, [0.33, 0, 0], [1.2, 0.17, 0.17], SKY);
    caja(m, [0.78, -0.19, 0], [0.15, 0.22, 0.15], TURQ);
    caja(m, [0.53, -0.15, 0], [0.13, 0.15, 0.15], TURQ);
    m.v = m.v.map(([x, y, z]) => [x * 1.3, y * 1.3, z * 1.3]);
    m.f.forEach((c) => (c.ref = [c.ref[0] * 1.3, c.ref[1] * 1.3, c.ref[2] * 1.3]));
    return m;
  },
  adn: () => {
    const m = nueva();
    const n = 8;
    const pa: V3[] = [];
    const pb: V3[] = [];
    for (let i = 0; i < n; i++) {
      const y = -1 + (2 * i) / (n - 1);
      const t = (i / (n - 1)) * Math.PI * 2.2;
      pa.push([0.55 * Math.cos(t), y, 0.55 * Math.sin(t)]);
      pb.push([-0.55 * Math.cos(t), y, -0.55 * Math.sin(t)]);
    }
    for (let i = 0; i < n; i++) {
      cilindro(m, pa[i], pb[i], 0.05, MIST);
      esfera(m, pa[i], 0.15, TURQ);
      esfera(m, pb[i], 0.15, SKY);
      if (i < n - 1) {
        cilindro(m, pa[i], pa[i + 1], 0.06, TURQ, 5);
        cilindro(m, pb[i], pb[i + 1], 0.06, SKY, 5);
      }
    }
    return m;
  },
};

export type Tipo = "casa" | "edificio" | "llave" | "adn";

function rgb(hex: string): V3 {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const LUZ = norm([-0.55, 0.75, -0.65]);

type Props = {
  tipo: Tipo;
  className?: string;
  /** desfase del giro, para que no giren todas iguales */
  fase?: number;
  /** inclinación de la cámara (radianes) */
  inclinacion?: number;
  /** velocidad de giro (radianes por segundo); negativo gira al revés */
  velocidad?: number;
};

export function Figura3D({ tipo, className = "", fase = 0, inclinacion = 0.38, velocidad = 0.45 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const malla = MALLAS[tipo]();
    const colores = new Map<string, V3>();
    malla.f.forEach((f) => colores.set(f.c, rgb(f.c)));
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, t = 0, ultimo = 0;
    const D = 6;

    const medir = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    };

    const dibujar = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!w || !h) return;
      const ay = fase + t * velocidad;
      // negativo: la cámara mira desde arriba
      const ax = -inclinacion;
      const sy = Math.sin(ay), cy = Math.cos(ay), sx = Math.sin(ax), cx = Math.cos(ax);
      const flota = Math.sin(t * 1.1 + fase) * 0.07;
      const tr = ([x, y, z]: V3): V3 => {
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y1 = y + flota;
        return [x1, y1 * cx - z1 * sx, y1 * sx + z1 * cx + D];
      };
      const f = Math.min(w, h) * 2.05;
      const ox = w / 2, oy = h / 2 - h * 0.04;
      const pv = malla.v.map(tr);

      // sombra suave en el piso
      const sombra = ctx.createRadialGradient(ox, h * 0.9, 0, ox, h * 0.9, w * 0.32);
      sombra.addColorStop(0, "rgba(11,37,64,0.16)");
      sombra.addColorStop(1, "rgba(11,37,64,0)");
      ctx.fillStyle = sombra;
      ctx.beginPath();
      ctx.ellipse(ox, h * 0.9, w * 0.32, h * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();

      const visibles: { z: number; pts: [number, number][]; col: string }[] = [];
      for (const cara of malla.f) {
        const p = cara.i.map((k) => pv[k]);
        let n = norm(cruz([p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]]));
        const r = tr(cara.ref);
        const cen: V3 = [0, 0, 0];
        for (const q of p) { cen[0] += q[0] / p.length; cen[1] += q[1] / p.length; cen[2] += q[2] / p.length; }
        // normal hacia afuera de la pieza
        if (n[0] * (cen[0] - r[0]) + n[1] * (cen[1] - r[1]) + n[2] * (cen[2] - r[2]) < 0) n = [-n[0], -n[1], -n[2]];
        // solo las caras que miran a la cámara
        if (n[0] * cen[0] + n[1] * cen[1] + n[2] * cen[2] >= 0) continue;
        const luz = 0.52 + 0.48 * Math.max(0, n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2]);
        const [cr, cg, cb] = colores.get(cara.c)!;
        visibles.push({
          z: cen[2],
          pts: p.map(([x, y, z]) => [ox + (f * x) / z, oy - (f * y) / z]),
          col: `rgb(${Math.round(cr * luz)},${Math.round(cg * luz)},${Math.round(cb * luz)})`,
        });
      }
      visibles.sort((a, b) => b.z - a.z);
      ctx.lineJoin = "round";
      ctx.lineWidth = 0.6;
      for (const v of visibles) {
        ctx.beginPath();
        ctx.moveTo(v.pts[0][0], v.pts[0][1]);
        for (let k = 1; k < v.pts.length; k++) ctx.lineTo(v.pts[k][0], v.pts[k][1]);
        ctx.closePath();
        ctx.fillStyle = v.col;
        ctx.strokeStyle = v.col;
        ctx.fill();
        ctx.stroke();
      }
    };

    const cuadro = (ahora: number) => {
      const dt = ultimo ? Math.min(0.05, (ahora - ultimo) / 1000) : 0;
      ultimo = ahora;
      t += dt;
      dibujar();
      raf = visible ? requestAnimationFrame(cuadro) : 0;
    };

    medir();
    const ro = new ResizeObserver(() => {
      medir();
      dibujar();
    });
    ro.observe(cv);
    dibujar();
    if (quieto) return () => ro.disconnect();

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
  }, [tipo, fase, inclinacion, velocidad]);

  return <canvas ref={ref} className={`block ${className}`} aria-hidden />;
}
