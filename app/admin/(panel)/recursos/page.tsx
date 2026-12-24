import type { Metadata } from "next";
import Link from "next/link";
import { restaurarRecurso } from "@/app/admin/acciones";
import { BorrarRecurso } from "@/components/admin/borrar-recurso";
import { Encabezado, Panel, botonFuerte, botonSuave } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";
import { hace, num } from "@/lib/admin/nombres";
import type { FilaRecurso } from "@/lib/contenido";
import { leer } from "@/lib/db";
import { RECURSOS, type Recurso } from "@/lib/recursos";

export const metadata: Metadata = { title: "Recursos" };

export default async function Recursos() {
  await exigirAdmin();
  const [filas, vistas, bajadas] = await Promise.all([
    leer<FilaRecurso>("SELECT * FROM recursos ORDER BY creado DESC"),
    leer<{ k: string; n: number }>("SELECT ruta k, COUNT(DISTINCT dia || visitante) n FROM eventos WHERE tipo='vista' AND ruta LIKE '/recursos/%' GROUP BY ruta"),
    leer<{ k: string; n: number }>("SELECT recurso k, COUNT(*) n FROM leads WHERE tipo='recurso' GROUP BY recurso"),
  ]);
  const propios = new Map(filas.map((f) => [f.slug, f]));
  const originales = new Set(RECURSOS.map((r) => r.slug));
  const todos = [
    ...filas.filter((f) => !originales.has(f.slug)).map((f) => ({ r: JSON.parse(f.datos) as Recurso, f })),
    ...RECURSOS.map((r) => { const f = propios.get(r.slug); return { r: f ? (JSON.parse(f.datos) as Recurso) : r, f }; }),
  ];
  const lista = todos.filter(({ f }) => f?.estado !== "eliminado");
  const eliminados = todos.filter(({ f }) => f?.estado === "eliminado");
  const v = new Map(vistas.map((x) => [x.k, x.n])), b = new Map(bajadas.map((x) => [x.k, x.n]));

  return (
    <>
      <Encabezado titulo="Recursos"><Link href="/admin/recursos/nuevo" className={botonFuerte}>Escribir uno nuevo</Link></Encabezado>
      <Panel className="overflow-x-auto">
        {lista.length === 0 && <p className="text-[14px] text-muted">No hay recursos. Escribí uno nuevo o restaurá alguno de los eliminados.</p>}
        <table hidden={lista.length === 0} className="w-full min-w-[640px] text-left text-[14px]">
          <thead><tr className="text-[13px] text-muted"><th className="pb-3 font-medium">Título</th><th className="pb-3 font-medium">Tipo</th><th className="pb-3 font-medium">Estado</th><th className="pb-3 text-right font-medium">Lectores</th><th className="pb-3 text-right font-medium">Mails dejados</th></tr></thead>
          <tbody>
            {lista.map(({ r, f }) => (
              <tr key={r.slug} className="border-t border-line hover:bg-[#f8fafc]">
                <td className="py-3.5 pr-5"><Link href={`/admin/recursos/${r.slug}`} className="font-semibold hover:text-sky-deep hover:underline">{r.titulo}</Link><span className="block text-[13px] text-muted">{r.tema} · {r.autor}{f && ` · editado ${hace(f.actualizado)}`}</span>
                  <span className="mt-2.5 flex flex-wrap items-start gap-2">
                    <Link href={`/admin/recursos/${r.slug}`} className={botonSuave} aria-label={`Editar ${r.titulo}`}>Editar</Link>
                    <BorrarRecurso slug={r.slug} original={originales.has(r.slug)} />
                  </span>
                </td>
                <td className="pr-5">{r.formato}</td>
                <td className="pr-5 whitespace-nowrap">{f?.estado === "borrador" ? <span className="text-muted">Borrador</span> : <span className="font-semibold text-[#0a7a4b]">Publicado</span>}</td>
                <td className="text-right tabular-nums">{num(v.get(`/recursos/${r.slug}`) ?? 0)}</td>
                <td className="text-right tabular-nums">{r.formato === "Descargable" ? num(b.get(r.slug) ?? 0) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      {eliminados.length > 0 && (
        <Panel titulo="Eliminados" className="mt-4">
          <ul>
            {eliminados.map(({ r }) => (
              <li key={r.slug} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3 text-[14px] first:border-t-0">
                <span>{r.titulo}</span>
                <form action={restaurarRecurso.bind(null, r.slug)}><button className={botonSuave}>Restaurar</button></form>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
