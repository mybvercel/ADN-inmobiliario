"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, abrirSesion, claveCorrecta, exigirAdmin, hayClave } from "@/lib/admin/auth";
import { ESTADO } from "@/lib/admin/nombres";
import { textoABloques } from "@/lib/admin/formato";
import { escribir, leer } from "@/lib/db";
import { CAMPOS } from "@/lib/textos";
import { RECURSOS, TEMAS, type Recurso, type Tema } from "@/lib/recursos";

export type Aviso = { ok: boolean; msg: string; n?: number } | null;
const falla = (msg: string): Aviso => ({ ok: false, msg });
const listo = (msg: string): Aviso => ({ ok: true, msg, n: Date.now() });

/* ---------------- Entrada ---------------- */
const intentos = new Map<string, { n: number; hasta: number }>();

export async function entrar(_: Aviso, fd: FormData): Promise<Aviso> {
  if (!hayClave()) return falla("Todavía no hay una clave configurada en el servidor.");
  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0];
  const i = intentos.get(ip);
  if (i && i.hasta > Date.now() && i.n >= 8) return falla("Demasiados intentos. Probá de nuevo en 10 minutos.");
  if (!claveCorrecta(String(fd.get("clave") ?? ""))) {
    intentos.set(ip, { n: i && i.hasta > Date.now() ? i.n + 1 : 1, hasta: Date.now() + 6e5 });
    await new Promise((r) => setTimeout(r, 600));
    return falla("La clave no es correcta.");
  }
  intentos.delete(ip);
  await abrirSesion();
  redirect("/admin");
}

export async function salir() {
  (await cookies()).delete(COOKIE);
  redirect("/admin/login");
}

/* ---------------- Contactos ---------------- */
export async function cambiarEstado(id: number, estado: string): Promise<Aviso> {
  await exigirAdmin();
  if (!(estado in ESTADO)) return falla("Ese estado no existe.");
  await escribir("UPDATE leads SET estado = ? WHERE id = ?", [estado, Number(id)]);
  updateTag("panel");
  return listo("Guardado");
}

export async function guardarNotas(id: number, _: Aviso, fd: FormData): Promise<Aviso> {
  await exigirAdmin();
  await escribir("UPDATE leads SET notas = ? WHERE id = ?", [String(fd.get("notas") ?? "").trim().slice(0, 4000) || null, Number(id)]);
  updateTag("panel");
  return listo("Nota guardada");
}

export async function borrarContacto(id: number) {
  await exigirAdmin();
  await escribir("DELETE FROM leads WHERE id = ?", [Number(id)]);
  updateTag("panel");
  redirect("/admin/contactos");
}

/* ---------------- Textos ---------------- */
export async function guardarTextos(_: Aviso, fd: FormData): Promise<Aviso> {
  await exigirAdmin();
  const actuales = new Map((await leer<{ clave: string; valor: string }>("SELECT clave, valor FROM textos")).map((f) => [f.clave, f.valor]));
  const cambios: [string, string, string][] = [];
  for (const [clave, v] of fd.entries()) {
    const campo = CAMPOS.get(clave);
    if (!campo || typeof v !== "string") continue;
    const nuevo = v.replace(/\s+/g, " ").trim();
    if (!nuevo) return falla(`«${campo.nombre}» no puede quedar vacío.`);
    if (nuevo.length > campo.max) return falla(`«${campo.nombre}» tiene ${nuevo.length} letras y el máximo es ${campo.max}.`);
    const antes = actuales.get(clave) ?? campo.def;
    if (nuevo !== antes) cambios.push([clave, antes, nuevo]);
  }
  if (!cambios.length) return listo("No había cambios para publicar");
  for (const [clave, antes, despues] of cambios) await ponerTexto(clave, antes, despues);
  updateTag("textos");
  return listo(cambios.length === 1 ? "Publicado: 1 cambio" : `Publicado: ${cambios.length} cambios`);
}

async function ponerTexto(clave: string, antes: string, despues: string) {
  if (despues === CAMPOS.get(clave)!.def) await escribir("DELETE FROM textos WHERE clave = ?", [clave]);
  else await escribir("INSERT INTO textos (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor, actualizado = datetime('now')", [clave, despues]);
  await escribir("INSERT INTO textos_historial (clave, antes, despues) VALUES (?, ?, ?)", [clave, antes, despues]);
}

/** Vuelve un texto a como estaba antes de un cambio del historial. */
export async function deshacerCambio(id: number): Promise<Aviso> {
  await exigirAdmin();
  const [h] = await leer<{ clave: string; antes: string }>("SELECT clave, antes FROM textos_historial WHERE id = ?", [Number(id)]);
  const campo = h && CAMPOS.get(h.clave);
  if (!campo) return falla("Ese cambio ya no se puede deshacer.");
  const [a] = await leer<{ valor: string }>("SELECT valor FROM textos WHERE clave = ?", [h.clave]);
  const actual = a?.valor ?? campo.def;
  if (actual === h.antes) return listo("Ya estaba así");
  await ponerTexto(h.clave, actual, h.antes);
  updateTag("textos");
  return listo("Texto restaurado");
}

/* ---------------- Recursos ---------------- */
const aSlug = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");

/** La etiqueta renueva los listados; la ruta, las páginas de cada recurso, que si no muestran la versión vieja una vez más. */
function refrescarRecursos() {
  updateTag("recursos");
  revalidatePath("/recursos/[slug]", "page");
}

export async function guardarRecurso(slugActual: string | null, _: Aviso, fd: FormData): Promise<Aviso> {
  await exigirAdmin();
  const v = (k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
  const titulo = v("titulo", 110), bajada = v("bajada", 220), cuerpo = v("cuerpo", 30000), enlace = v("enlace", 500);
  const estado = fd.get("estado") === "publicado" ? "publicado" : "borrador";
  if (!titulo) return falla("Falta el título.");
  if (estado === "publicado" && !bajada) return falla("Falta la bajada: es el resumen que se ve en la tarjeta.");
  if (estado === "publicado" && !cuerpo) return falla("Falta el contenido.");
  if (enlace && !/^https:\/\/[^\s]+$/.test(enlace)) return falla("El enlace al archivo tiene que empezar con https://");
  const tema = (TEMAS as string[]).includes(v("tema", 60)) ? (v("tema", 60) as Tema) : TEMAS[0];
  const descargable = fd.get("formato") === "Descargable";
  const incluye = v("incluye", 1200).split("\n").map((l) => l.replace(/^[-•]\s*/, "").trim()).filter(Boolean);

  const deFabrica = RECURSOS.some((r) => r.slug === slugActual);
  if (estado === "publicado" && descargable && !enlace && !deFabrica) return falla("Falta el enlace al archivo: sin eso, la persona deja su mail y no recibe nada.");

  const slug = slugActual ?? aSlug(titulo);
  if (!slug) return falla("El título tiene que tener letras o números.");
  if (!slugActual) {
    const [ya] = await leer<{ estado: string }>("SELECT estado FROM recursos WHERE slug = ?", [slug]);
    // Uno eliminado deja libre su título.
    if (ya ? ya.estado !== "eliminado" : RECURSOS.some((r) => r.slug === slug)) return falla("Ya hay un recurso con ese título. Cambialo un poco.");
  }

  const datos: Recurso = {
    slug, titulo, bajada, tema, formato: descargable ? "Descargable" : "Artículo", autor: v("autor", 60) || "Equipo ADN",
    minutos: Math.max(1, Math.round(cuerpo.split(/\s+/).filter(Boolean).length / 200)),
    cuerpo: textoABloques(cuerpo),
    ...(descargable ? { descargable: { nombre: titulo, que_incluye: incluye }, enlace: enlace || undefined } : {}),
  };
  await escribir(
    "INSERT INTO recursos (slug, estado, datos) VALUES (?, ?, ?) ON CONFLICT(slug) DO UPDATE SET estado = excluded.estado, datos = excluded.datos, actualizado = datetime('now')",
    [slug, estado, JSON.stringify(datos)],
  );
  refrescarRecursos();
  if (!slugActual) redirect(`/admin/recursos/${slug}?creado=1`);
  return listo(estado === "publicado" ? "Publicado en la web" : "Guardado como borrador");
}

/** Los que vinieron con la web están en el código: en vez de borrarlos se anotan como eliminados. */
export async function borrarRecurso(slug: string) {
  await exigirAdmin();
  const original = RECURSOS.find((r) => r.slug === slug);
  if (original) {
    await escribir(
      "INSERT INTO recursos (slug, estado, datos) VALUES (?, 'eliminado', ?) ON CONFLICT(slug) DO UPDATE SET estado = 'eliminado', actualizado = datetime('now')",
      [original.slug, JSON.stringify(original)],
    );
  } else await escribir("DELETE FROM recursos WHERE slug = ?", [String(slug)]);
  refrescarRecursos();
  redirect("/admin/recursos");
}

/** Vuelve un recurso de la web a su texto original (y lo trae de vuelta si estaba eliminado). */
export async function restaurarRecurso(slug: string) {
  await exigirAdmin();
  if (RECURSOS.some((r) => r.slug === slug)) await escribir("DELETE FROM recursos WHERE slug = ?", [slug]);
  refrescarRecursos();
  redirect("/admin/recursos");
}
