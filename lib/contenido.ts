import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { leer } from "@/lib/db";
import { FAQ } from "@/lib/site";
import { TEXTOS_ORIGINALES, type Textos } from "@/lib/textos";
import { RECURSOS, type Recurso } from "@/lib/recursos";

/** Lo que ve el público: originales del código + lo cambiado en el panel. Se guarda en caché hasta el próximo cambio. */

export async function getTextos(): Promise<Textos> {
  "use cache";
  cacheTag("textos");
  cacheLife("max");
  try {
    const filas = await leer<{ clave: string; valor: string }>("SELECT clave, valor FROM textos");
    return { ...TEXTOS_ORIGINALES, ...Object.fromEntries(filas.filter((f) => f.clave in TEXTOS_ORIGINALES).map((f) => [f.clave, f.valor])) };
  } catch (e) {
    console.error("[textos]", (e as Error).message);
    return TEXTOS_ORIGINALES;
  }
}

export async function getFaq() {
  const t = await getTextos();
  // Si ADN reescribió la respuesta, ya no se muestra la marca de dato pendiente.
  return FAQ.map((f, i) => ({ q: t[`faq.${i}.q`], a: t[`faq.${i}.a`], dato: t[`faq.${i}.a`] === f.a ? f.dato : undefined }));
}

export type FilaRecurso = { slug: string; estado: "publicado" | "borrador" | "eliminado"; datos: string; creado: string; actualizado: string };

/** Los del panel van primero, del más nuevo al más viejo; si comparten dirección con uno original, lo reemplazan. */
export async function getRecursos(): Promise<Recurso[]> {
  "use cache";
  cacheTag("recursos");
  cacheLife("max");
  return leerRecursos();
}

async function leerRecursos(): Promise<Recurso[]> {
  try {
    const filas = await leer<FilaRecurso>("SELECT * FROM recursos ORDER BY creado DESC");
    const propias = new Map(filas.map((f) => [f.slug, f]));
    const abrir = (f: FilaRecurso): Recurso => ({ ...(JSON.parse(f.datos) as Recurso), slug: f.slug, propio: true });
    const originales = new Set(RECURSOS.map((r) => r.slug));
    return [
      ...filas.filter((f) => f.estado === "publicado" && !originales.has(f.slug)).map(abrir),
      ...RECURSOS.flatMap((r) => {
        const f = propias.get(r.slug);
        return !f ? [r] : f.estado === "publicado" ? [abrir(f)] : [];
      }),
    ];
  } catch (e) {
    console.error("[recursos]", (e as Error).message);
    return RECURSOS;
  }
}

export async function getRecursoPublicado(slug: string) {
  const r = (await getRecursos()).find((x) => x.slug === slug);
  if (r) return r;
  // La primera visita a un recurso recién publicado puede traer la lista vieja: antes de dar 404 se mira la base.
  await connection();
  return (await leerRecursos()).find((x) => x.slug === slug);
}

/** Tres para la home: lo último que publicó ADN y, si falta, los elegidos del principio. */
export async function getDestacados() {
  const todos = await getRecursos();
  const nuevos = todos.filter((r) => r.propio && !RECURSOS.some((o) => o.slug === r.slug));
  const elegidos = [RECURSOS[4], RECURSOS[2], RECURSOS[1]].map((o) => todos.find((r) => r.slug === o.slug)).filter((r) => r !== undefined);
  return [...new Set([...nuevos, ...elegidos, ...todos])].slice(0, 3);
}
