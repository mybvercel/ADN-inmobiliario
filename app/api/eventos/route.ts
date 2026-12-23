import { createHash } from "node:crypto";
import { COOKIE, panelAbierto, tokenValido } from "@/lib/admin/auth";
import { escribir, type Valor } from "@/lib/db";
import { nombreFuente, nombreLugar } from "@/lib/admin/nombres";

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios/i;
const TIPOS = new Set(["vista", "clic", "accion", "lectura"]);
const txt = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const prop = (v: unknown) => (typeof v === "number" && v >= 0 && v <= 1 ? v : null);

/** Freno simple por visitante, para que nadie llene la base. */
const usos = new Map<string, { n: number; hasta: number }>();

export async function POST(req: Request) {
  const nada = new Response(null, { status: 204 });
  const h = req.headers;
  const ua = h.get("user-agent") ?? "";
  if (!ua || BOTS.test(ua) || h.get("dnt") === "1" || h.get("sec-gpc") === "1") return nada;
  if (h.get("sec-fetch-site") && h.get("sec-fetch-site") !== "same-origin") return nada;
  // Las visitas del equipo, con el panel abierto en el mismo navegador, no cuentan.
  const galleta = (h.get("cookie") ?? "").split("; ").find((c) => c.startsWith(`${COOKIE}=`));
  if (!panelAbierto() && tokenValido(galleta?.slice(COOKIE.length + 1))) return nada;

  const crudo = await req.text();
  if (crudo.length > 16000) return nada;
  let b: { s?: unknown; r?: unknown; w?: unknown; ev?: unknown };
  try {
    b = JSON.parse(crudo) ?? {};
  } catch {
    return nada;
  }
  const sesion = txt(b.s, 40).replace(/[^a-z0-9]/gi, "");
  const ruta = txt(b.r, 120);
  if (!sesion || !ruta.startsWith("/") || ruta.startsWith("/admin") || !Array.isArray(b.ev)) return nada;

  // Día en Argentina (UTC-3 todo el año). El identificador cambia cada día y no permite volver a la persona.
  const dia = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const visitante = createHash("sha256").update(`${process.env.ADMIN_KEY ?? "adn"}|${dia}|${ip}|${ua}`).digest("hex").slice(0, 16);

  const ahora = Date.now();
  const uso = usos.get(visitante);
  if (!uso || uso.hasta < ahora) {
    if (usos.size > 5000) usos.clear();
    usos.set(visitante, { n: 1, hasta: ahora + 60_000 });
  } else if (++uso.n > 60) return nada;

  const ancho = typeof b.w === "number" ? b.w : 1200;
  const dispositivo = ancho < 768 ? "celular" : ancho < 1024 ? "tablet" : "computadora";
  const lugar = nombreLugar(h.get("x-vercel-ip-country"), h.get("x-vercel-ip-country-region"));

  const filas: Valor[][] = [];
  for (const e of (b.ev as Record<string, unknown>[]).slice(0, 40)) {
    const tipo = txt(e?.t, 10);
    if (!TIPOS.has(tipo)) continue;
    const valor = typeof e.v === "number" && Number.isFinite(e.v) ? Math.min(7200, Math.max(0, e.v)) : null;
    filas.push([
      dia, visitante, sesion, tipo, ruta, dispositivo,
      tipo === "vista" ? nombreFuente(txt(e.ref, 100), txt(e.utm, 40)) : null, lugar,
      txt(e.n, 48) || null, txt(e.d, 48) || null, txt(e.z, 40) || null, prop(e.x), prop(e.y), valor,
    ]);
  }
  if (filas.length) {
    const hueco = `(${Array(14).fill("?").join(",")})`;
    try {
      await escribir(
        `INSERT INTO eventos (dia, visitante, sesion, tipo, ruta, dispositivo, fuente, lugar, nombre, detalle, zona, x, y, valor) VALUES ${filas.map(() => hueco).join(",")}`,
        filas.flat(),
      );
    } catch (err) {
      console.error("[eventos]", (err as Error).message);
    }
  }
  return nada;
}
