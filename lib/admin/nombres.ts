/** Nombres legibles para lo que llega de la medición y de los formularios. */

const PROVINCIAS: Record<string, string> = {
  A: "Salta", B: "Buenos Aires", C: "CABA", D: "San Luis", E: "Entre Ríos", F: "La Rioja", G: "Santiago del Estero", H: "Chaco",
  J: "San Juan", K: "Catamarca", L: "La Pampa", M: "Mendoza", N: "Misiones", P: "Formosa", Q: "Neuquén", R: "Río Negro",
  S: "Santa Fe", T: "Tucumán", U: "Chubut", V: "Tierra del Fuego", W: "Corrientes", X: "Córdoba", Y: "Jujuy", Z: "Santa Cruz",
};

export function nombreLugar(pais: string | null, region: string | null) {
  if (!pais) return null;
  if (pais === "AR") return (region && PROVINCIAS[region]) || "Argentina";
  try {
    return new Intl.DisplayNames(["es"], { type: "region" }).of(pais) ?? pais;
  } catch {
    return pais;
  }
}

export function nombreFuente(ref: string, utm: string) {
  const t = (utm || ref).toLowerCase();
  if (!t) return "Directo";
  if (/instagram|^ig$/.test(t)) return "Instagram";
  if (/whatsapp|wa\.me|^wa$/.test(t)) return "WhatsApp";
  if (/facebook|fb\.|^fb$/.test(t)) return "Facebook";
  if (/linkedin|lnkd/.test(t)) return "LinkedIn";
  if (/google/.test(t)) return "Google";
  if (/bing|duckduckgo|yahoo|ecosia/.test(t)) return "Otros buscadores";
  if (/chatgpt|openai|claude|perplexity|gemini/.test(t)) return "Asistentes de IA";
  return t.replace(/^www\./, "").slice(0, 40);
}

export const TIPO: Record<string, string> = {
  diagnostico: "Diagnóstico", reunion: "Reunión", recurso: "Descarga", autodiagnostico: "Autodiagnóstico", newsletter: "Newsletter",
};

export const ESTADOS = [
  { id: "nuevo", t: "Nuevo" },
  { id: "contactado", t: "Contactado" },
  { id: "en_curso", t: "En conversación" },
  { id: "cliente", t: "Cliente" },
  { id: "descartado", t: "Descartado" },
] as const;
export const ESTADO: Record<string, string> = Object.fromEntries(ESTADOS.map((e) => [e.id, e.t]));

export function nombreRuta(r: string) {
  const fijas: Record<string, string> = { "/": "Inicio", "/diagnostico": "Diagnóstico", "/recursos": "Recursos", "/privacidad": "Privacidad" };
  return fijas[r] ?? r.replace(/^\/recursos\//, "Recurso: ").replace(/-/g, " ");
}

const nf = new Intl.NumberFormat("es-AR");
export const num = (n: number) => nf.format(n);

/** Las fechas de la base están en UTC; se muestran en hora de Argentina. */
export function fecha(utc: string, conHora = true) {
  const d = new Date(`${utc.replace(" ", "T")}Z`);
  return new Intl.DateTimeFormat("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "numeric", month: "short", ...(conHora ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" } : {}) }).format(d);
}

export function hace(utc: string) {
  const min = Math.max(0, Math.round((Date.now() - new Date(`${utc.replace(" ", "T")}Z`).getTime()) / 60000));
  if (min < 1) return "recién";
  if (min < 60) return `hace ${min} min`;
  if (min < 1440) return `hace ${Math.floor(min / 60)} h`;
  return min < 2880 ? "ayer" : `hace ${Math.floor(min / 1440)} días`;
}

export const RANGOS = [7, 30, 90] as const;
export function leerRango(v: unknown) {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return (RANGOS as readonly number[]).includes(n) ? n : 30;
}
