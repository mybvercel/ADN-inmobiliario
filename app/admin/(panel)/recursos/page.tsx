import type { Metadata } from "next";
import Link from "next/link";
import { Encabezado, Panel, botonFuerte } from "@/components/admin/ui";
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
  const lista = [
    ...filas.filter((f) => !originales.has(f.slug)).map((f) => ({ r: JSON.parse(f.datos) as Recurso, f })),
    ...RECURSOS.map((r) => { const f = propios.get(r.slug); return { r: f ? (JSON.parse(f.datos) as Recurso) : r, f }; }),
  ];
  const v = new Map(vistas.map((x) => [x.k, x.n])), b = new Map(bajadas.map((x) => [x.k, x.n]));

  return (
    <>
      <Encabezado titulo="Recursos"><Link href="/admin/recursos/nuevo" className={botonFuerte}>Escribir uno nuevo</Link></Encabezado>
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[14px]">
          <thead><tr className="text-[13px] text-muted"><th className="pb-3 font-medium">Título</th><th className="pb-3 font-medium">Tipo</th><th className="pb-3 font-medium">Estado</th><th className="pb-3 text-right font-medium">Lectores</th><th className="pb-3 text-right font-medium">Mails dejados</th></tr></thead>
          <tbody>
            {lista.map(({ r, f }) => (
              <tr key={r.slug} className="border-t border-line hover:bg-[#f8fafc]">
                <td className="py-3.5 pr-5"><Link href={`/admin/recursos/${r.slug}`} className="font-semibold hover:text-sky-deep hover:underline">{r.titulo}</Link><span className="block text-[13px] text-muted">{r.tema} · {r.autor}{f && ` · editado ${hace(f.actualizado)}`}</span></td>
                <td className="pr-5">{r.formato}</td>
                <td className="pr-5 whitespace-nowrap">{f?.estado === "borrador" ? <span className="text-muted">Borrador</span> : <span className="font-semibold text-[#0a7a4b]">Publicado</span>}</td>
                <td className="text-right tabular-nums">{num(v.get(`/recursos/${r.slug}`) ?? 0)}</td>
                <td className="text-right tabular-nums">{r.formato === "Descargable" ? num(b.get(r.slug) ?? 0) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
