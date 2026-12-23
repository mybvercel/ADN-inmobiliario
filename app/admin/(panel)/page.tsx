import type { Metadata } from "next";
import Link from "next/link";
import { Linea } from "@/components/admin/grafico";
import { Barras, Cifra, Embudo, Encabezado, Panel, Rango, Vacio } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";
import { contactos, embudo, visitas } from "@/lib/admin/metricas";
import { TIPO, hace, leerRango, nombreRuta } from "@/lib/admin/nombres";
import { leer } from "@/lib/db";

export const metadata: Metadata = { title: "Resumen" };
const enlace = "text-[13px] font-semibold text-sky-deep hover:underline";

export default async function Resumen({ searchParams }: PageProps<"/admin">) {
  await exigirAdmin();
  const dias = leerRango((await searchParams).dias);
  const [v, e, nuevos, [hecho]] = await Promise.all([
    visitas(dias), embudo(dias), contactos({ estado: "nuevo" }, 40),
    leer<{ vistas: number; diag: number; textos: number }>("SELECT (SELECT COUNT(*) FROM eventos WHERE tipo='vista') vistas, (SELECT COUNT(*) FROM leads WHERE tipo='diagnostico') diag, (SELECT COUNT(*) FROM textos_historial) textos"),
  ]);
  const atender = nuevos.filter((c) => c.tipo !== "newsletter").slice(0, 6);
  const pasos = [
    { ok: hecho.vistas > 0, t: "Abrí la web desde el celular", d: "La visita aparece acá en segundos. Desde este navegador no cuenta, porque tenés la sesión abierta." },
    { ok: hecho.diag > 0, t: "Hacé un diagnóstico de prueba", d: "Vas a ver el contacto, sus respuestas y el puntaje." },
    { ok: hecho.textos > 0, t: "Cambiá un texto de la web", d: "Se publica al instante y podés deshacerlo.", href: "/admin/textos" },
  ];
  const q = `?dias=${dias}`;

  return (
    <>
      <Encabezado titulo="Resumen">
        <div className="flex flex-wrap items-center gap-4">
          {v.enVivo > 0 && <span className="flex items-center gap-2 text-[14px]"><span aria-hidden className="h-2 w-2 rounded-full bg-[#0a7a4b]" />{v.enVivo} {v.enVivo === 1 ? "persona" : "personas"} ahora en la web</span>}
          <Rango dias={dias} base="/admin" />
        </div>
      </Encabezado>

      {pasos.some((p) => !p.ok) && (
        <Panel titulo="Para empezar" className="mb-4">
          <ol className="grid gap-5 md:grid-cols-3">
            {pasos.map((p, i) => (
              <li key={p.t} className="flex gap-3">
                <span aria-hidden className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold ${p.ok ? "bg-turq" : "bg-[#e4eef6]"}`}>{p.ok ? "✓" : i + 1}</span>
                <div className="text-[14px]">
                  <p className="font-semibold">{p.href ? <Link href={p.href} className="text-sky-deep hover:underline">{p.t}</Link> : p.t}{p.ok && <span className="sr-only"> (hecho)</span>}</p>
                  <p className="mt-0.5 leading-relaxed text-muted">{p.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      <div className="grid gap-px overflow-hidden rounded-[14px] border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
        <Cifra nombre="Visitantes" valor={v.ahora.visitantes} antes={v.antes.visitantes} dias={dias} href={`/admin/visitas${q}`} />
        <Cifra nombre="Contactos nuevos" valor={v.ahora.contactos} antes={v.antes.contactos} dias={dias} href="/admin/contactos" />
        <Cifra nombre="Diagnósticos completos" valor={v.ahora.diagnosticos} antes={v.antes.diagnosticos} dias={dias} href={`/admin/diagnosticos${q}`} />
        <Cifra nombre="Reuniones pedidas" valor={v.ahora.reuniones} antes={v.antes.reuniones} dias={dias} href="/admin/reuniones" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.75fr_1fr]">
        <Panel titulo="Visitantes por día" accion={<Link href={`/admin/visitas${q}`} className={enlace}>Ver detalle</Link>}>
          {v.serie.some((s) => s.n || s.antes) ? <Linea datos={v.serie} /> : <Vacio titulo="Todavía no hubo visitas en este período">Cuando alguien entre a la web, acá vas a ver cuántas personas entraron cada día.</Vacio>}
        </Panel>
        <Panel titulo="Para responder" accion={atender.length > 0 && <Link href="/admin/contactos?estado=nuevo" className={enlace}>Ver todos</Link>}>
          {atender.length ? (
            <ul className="-mx-2 divide-y divide-line">
              {atender.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/contactos?id=${c.id}`} className="flex items-start justify-between gap-3 rounded-[8px] px-2 py-2.5 hover:bg-[#f1f5f8]">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold">{c.nombre || c.email}</span>
                      <span className="block truncate text-[13px] text-muted">{TIPO[c.tipo]}{c.inmobiliaria && ` · ${c.inmobiliaria}`}</span>
                    </span>
                    <span className="shrink-0 text-[13px] text-muted">{hace(c.creado)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Vacio titulo="No hay nadie esperando respuesta">Acá aparecen los contactos nuevos hasta que los marques como contactados.</Vacio>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel titulo="Camino al diagnóstico">
          {e[0].n ? <Embudo pasos={e} /> : <Vacio titulo="Sin recorridos todavía">Muestra en qué paso se va la gente antes de dejar sus datos.</Vacio>}
        </Panel>
        <Panel titulo="De dónde llegan">
          <Barras filas={v.fuentes} vacio={<Vacio titulo="Sin visitas todavía">Instagram, Google, WhatsApp o entrada directa.</Vacio>} />
        </Panel>
        <Panel titulo="Páginas más vistas">
          <Barras total={v.ahora.visitantes} filas={v.paginas.slice(0, 5).map((p) => ({ ...p, k: nombreRuta(p.k) }))} vacio={<Vacio titulo="Sin visitas todavía">Qué parte de la web interesa más.</Vacio>} />
        </Panel>
      </div>
    </>
  );
}
