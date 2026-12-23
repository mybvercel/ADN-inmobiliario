import "server-only";
import { leer } from "@/lib/db";

const DIA_LEAD = "date(creado, '-3 hours')";
const masDias = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const hoyAR = () => new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);

function periodo(dias: number) {
  const hasta = hoyAR();
  const desde = masDias(hasta, 1 - dias);
  return { desde, hasta, antesDesde: masDias(desde, -dias), antesHasta: masDias(desde, -1) };
}

type Conteo = { k: string; n: number };

/** Un visitante se cuenta una vez por día: el identificador anónimo se renueva cada noche. */
const VISITANTES = "COUNT(DISTINCT dia || visitante)";

async function totales(desde: string, hasta: string) {
  const [[v], leads] = await Promise.all([
    leer<{ visitantes: number; vistas: number; sesiones: number }>(
      `SELECT ${VISITANTES} visitantes, COUNT(*) vistas, COUNT(DISTINCT sesion) sesiones FROM eventos WHERE tipo='vista' AND dia BETWEEN ? AND ?`, [desde, hasta]),
    leer<Conteo>(`SELECT tipo k, COUNT(*) n FROM leads WHERE ${DIA_LEAD} BETWEEN ? AND ? GROUP BY tipo`, [desde, hasta]),
  ]);
  const de = (k: string) => leads.find((l) => l.k === k)?.n ?? 0;
  return { ...v, contactos: leads.reduce((s, l) => s + l.n, 0), diagnosticos: de("diagnostico"), reuniones: de("reunion") };
}

async function serieVisitantes(desde: string, hasta: string, dias: number) {
  const filas = await leer<Conteo>(`SELECT dia k, COUNT(DISTINCT visitante) n FROM eventos WHERE tipo='vista' AND dia BETWEEN ? AND ? GROUP BY dia`, [desde, hasta]);
  const m = new Map(filas.map((f) => [f.k, f.n]));
  return Array.from({ length: dias }, (_, i) => ({ dia: masDias(desde, i), n: m.get(masDias(desde, i)) ?? 0 }));
}

export async function visitas(dias: number) {
  const p = periodo(dias);
  const agrupar = (col: string, limite = 8) =>
    leer<Conteo>(`SELECT COALESCE(${col}, 'Sin dato') k, ${VISITANTES} n FROM eventos WHERE tipo='vista' AND dia BETWEEN ? AND ? GROUP BY 1 ORDER BY n DESC LIMIT ${limite}`, [p.desde, p.hasta]);
  // La fuente es la de la primera página de cada sesión: después, todas las vistas son «internas».
  const fuentes = leer<Conteo>(
    `SELECT fuente k, COUNT(*) n FROM eventos WHERE id IN (SELECT MIN(id) FROM eventos WHERE tipo='vista' AND dia BETWEEN ? AND ? GROUP BY sesion) GROUP BY fuente ORDER BY n DESC LIMIT 8`, [p.desde, p.hasta]);
  const [ahora, antes, serie, serieAntes, porFuente, paginas, dispositivos, lugares, horas, lectura, [vivo]] = await Promise.all([
    totales(p.desde, p.hasta), totales(p.antesDesde, p.antesHasta),
    serieVisitantes(p.desde, p.hasta, dias), serieVisitantes(p.antesDesde, p.antesHasta, dias),
    fuentes, agrupar("ruta"), agrupar("dispositivo"), agrupar("lugar", 10),
    leer<{ d: number; h: number; n: number }>(
      `SELECT CAST(strftime('%w', creado, '-3 hours') AS INTEGER) d, CAST(strftime('%H', creado, '-3 hours') AS INTEGER) h, COUNT(DISTINCT sesion) n FROM eventos WHERE tipo='vista' AND dia BETWEEN ? AND ? GROUP BY d, h`, [p.desde, p.hasta]),
    leer<{ k: string; seg: number; prof: number }>(
      `SELECT ruta k, AVG(seg) seg, AVG(prof) prof FROM (SELECT ruta, sesion, MAX(valor) seg, MAX(y) prof FROM eventos WHERE tipo='lectura' AND dia BETWEEN ? AND ? GROUP BY ruta, sesion) GROUP BY ruta`, [p.desde, p.hasta]),
    leer<{ n: number }>(`SELECT COUNT(DISTINCT visitante) n FROM eventos WHERE creado >= datetime('now', '-5 minutes')`),
  ]);
  return {
    ahora, antes, serie: serie.map((s, i) => ({ ...s, antes: serieAntes[i].n })),
    fuentes: porFuente, paginas, dispositivos, lugares, horas, lectura: new Map(lectura.map((l) => [l.k, l])), enVivo: vivo.n,
  };
}

/** Embudo por sesión: de entrar a la web a dejar los datos. */
export async function embudo(dias: number) {
  const p = periodo(dias);
  const [r] = await leer<Record<"a" | "b" | "c" | "d", number>>(
    `SELECT COUNT(DISTINCT CASE WHEN tipo='vista' THEN sesion END) a,
            COUNT(DISTINCT CASE WHEN tipo='vista' AND ruta='/diagnostico' THEN sesion END) b,
            COUNT(DISTINCT CASE WHEN nombre='diagnostico_inicio' THEN sesion END) c,
            COUNT(DISTINCT CASE WHEN nombre='lead_diagnostico' THEN sesion END) d
     FROM eventos WHERE dia BETWEEN ? AND ?`, [p.desde, p.hasta]);
  return [
    { t: "Entraron a la web", n: r.a },
    { t: "Abrieron el diagnóstico", n: r.b },
    { t: "Lo empezaron", n: r.c },
    { t: "Dejaron sus datos", n: r.d },
  ];
}

/** Cuántos llegaron a cada pregunta (diagnostico_paso N = respondieron la pregunta N). */
export async function abandono(dias: number) {
  const p = periodo(dias);
  const filas = await leer<{ k: string; n: number }>(
    `SELECT CASE WHEN nombre='diagnostico_inicio' THEN '0' WHEN nombre='lead_diagnostico' THEN '7' ELSE detalle END k, COUNT(DISTINCT sesion) n
     FROM eventos WHERE tipo='accion' AND nombre IN ('diagnostico_inicio','diagnostico_paso','lead_diagnostico') AND dia BETWEEN ? AND ? GROUP BY k`, [p.desde, p.hasta]);
  return new Map(filas.map((f) => [Number(f.k), f.n]));
}

export type Contacto = {
  id: number; creado: string; tipo: string; nombre: string | null; inmobiliaria: string | null; email: string; whatsapp: string | null;
  rol: string | null; equipo: string | null; desafio: string | null; recurso: string | null; puntaje: number | null; origen: string | null;
  estado: string; notas: string | null; turno: string | null;
};

export function contactos(f: { q?: string; tipo?: string; estado?: string } = {}, limite = 1000) {
  const donde: string[] = [], args: (string | number)[] = [];
  if (f.tipo) {
    donde.push("tipo = ?");
    args.push(f.tipo);
  }
  if (f.estado) {
    donde.push("estado = ?");
    args.push(f.estado);
  }
  if (f.q) {
    donde.push("(nombre LIKE ? OR inmobiliaria LIKE ? OR email LIKE ? OR replace(replace(whatsapp, ' ', ''), '-', '') LIKE ?)");
    const q = `%${f.q}%`;
    args.push(q, q, q, `%${f.q.replace(/[\s-]/g, "")}%`);
  }
  return leer<Contacto>(`SELECT * FROM leads ${donde.length ? `WHERE ${donde.join(" AND ")}` : ""} ORDER BY id DESC LIMIT ?`, [...args, limite]);
}

export async function sinAtender() {
  const [r] = await leer<{ n: number }>("SELECT COUNT(*) n FROM leads WHERE estado = 'nuevo' AND tipo <> 'newsletter'");
  return r.n;
}

/** Respuestas del diagnóstico: el formulario las guarda como «pregunta → respuesta», una por renglón. */
export function respuestas(desafio: string | null) {
  return (desafio ?? "").split("\n").flatMap((l) => {
    const i = l.indexOf(" → ");
    return i < 0 ? [] : [{ q: l.slice(0, i), a: l.slice(i + 3) }];
  });
}

export async function mapa(ruta: string, dispositivo: string, dias: number) {
  const p = periodo(dias);
  const args = [ruta, dispositivo, p.desde, p.hasta];
  const base = "ruta = ? AND dispositivo = ? AND dia BETWEEN ? AND ?";
  const [puntos, tocados, fondos] = await Promise.all([
    leer<{ zona: string; x: number; y: number }>(`SELECT zona, x, y FROM eventos WHERE tipo='clic' AND zona IS NOT NULL AND x IS NOT NULL AND y IS NOT NULL AND ${base} ORDER BY id DESC LIMIT 6000`, args),
    leer<Conteo>(`SELECT nombre k, COUNT(*) n FROM eventos WHERE tipo='clic' AND nombre IS NOT NULL AND ${base} GROUP BY nombre ORDER BY n DESC LIMIT 10`, args),
    leer<{ y: number }>(`SELECT MAX(y) y FROM eventos WHERE tipo='lectura' AND y IS NOT NULL AND ${base} GROUP BY sesion`, args),
  ]);
  return { puntos, tocados, fondos: fondos.map((f) => f.y) };
}
