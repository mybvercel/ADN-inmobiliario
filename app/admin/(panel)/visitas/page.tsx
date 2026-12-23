import type { Metadata } from "next";
import Link from "next/link";
import { Horarios, Linea } from "@/components/admin/grafico";
import { Barras, Encabezado, Panel, Rango, Vacio } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";
import { visitas } from "@/lib/admin/metricas";
import { leerRango, nombreRuta, num } from "@/lib/admin/nombres";

export const metadata: Metadata = { title: "Visitas" };

const tiempo = (s: number) => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`);

export default async function Visitas({ searchParams }: PageProps<"/admin/visitas">) {
  await exigirAdmin();
  const dias = leerRango((await searchParams).dias);
  const v = await visitas(dias);
  const nada = v.ahora.vistas === 0;
  const mayus = (t: string) => t[0].toUpperCase() + t.slice(1);

  return (
    <>
      <Encabezado titulo="Visitas"><Rango dias={dias} base="/admin/visitas" /></Encabezado>
      <Panel>
        <dl className="mb-6 flex flex-wrap gap-x-10 gap-y-4">
          {[["Visitantes", v.ahora.visitantes], ["Visitas", v.ahora.sesiones], ["Páginas vistas", v.ahora.vistas]].map(([t, n]) => (
            <div key={t}><dt className="text-[14px] text-muted">{t}</dt><dd className="font-display text-[1.7rem]">{num(n as number)}</dd></div>
          ))}
        </dl>
        {nada ? (
          <Vacio titulo="Todavía no hubo visitas en este período">Abrí la web desde el celular o en una ventana de incógnito: la visita aparece acá en segundos. Desde este navegador no cuenta, porque tenés la sesión abierta.</Vacio>
        ) : <Linea datos={v.serie} />}
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel titulo="De dónde llegan">
          <Barras filas={v.fuentes} vacio={<Vacio titulo="Sin datos todavía">Si compartís un link en Instagram o WhatsApp, agregale <code>?utm_source=instagram</code> al final para distinguirlo.</Vacio>} />
        </Panel>
        <Panel titulo="Provincias y países">
          <Barras filas={v.lugares} vacio={<Vacio titulo="Sin datos todavía">Desde dónde se conecta la gente. Es aproximado.</Vacio>} />
        </Panel>
      </div>

      <Panel titulo="Páginas" className="mt-4">
        {v.paginas.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-[14px]">
              <thead><tr className="text-[13px] text-muted"><th className="pb-2 font-medium">Página</th><th className="pb-2 text-right font-medium">Visitantes</th><th className="pb-2 text-right font-medium">Tiempo promedio</th><th className="pb-2 text-right font-medium">Llegan a leer</th><th /></tr></thead>
              <tbody className="tabular-nums">
                {v.paginas.map((p) => {
                  const l = v.lectura.get(p.k);
                  return (
                    <tr key={p.k} className="border-t border-line">
                      <td className="py-3 pr-4">{nombreRuta(p.k)}</td>
                      <td className="text-right font-semibold">{num(p.n)}</td>
                      <td className="text-right">{l?.seg ? tiempo(l.seg) : "—"}</td>
                      <td className="text-right">{l?.prof ? `${Math.round(l.prof * 100)} %` : "—"}</td>
                      <td className="pl-6 text-right"><Link href={`/admin/mapa?ruta=${encodeURIComponent(p.k)}&dias=${dias}`} className="font-semibold whitespace-nowrap text-sky-deep hover:underline">Mapa de calor</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <Vacio titulo="Sin páginas vistas todavía">Cada página con su tiempo promedio y hasta dónde bajan a leer.</Vacio>}
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.6fr]">
        <Panel titulo="Dispositivos">
          <Barras filas={v.dispositivos.map((d) => ({ ...d, k: mayus(d.k) }))} vacio={<Vacio titulo="Sin datos todavía">Celular, tablet o computadora.</Vacio>} />
        </Panel>
        <Panel titulo="Días y horarios">
          {v.horas.length ? <Horarios datos={v.horas} /> : <Vacio titulo="Sin datos todavía">Sirve para elegir a qué hora publicar en redes o mandar un mail.</Vacio>}
        </Panel>
      </div>
      <p className="mt-5 max-w-[75ch] text-[13px] leading-relaxed text-muted">Medición propia, sin cookies. Cada persona se cuenta una vez por día. No se registra a quien pide no ser rastreado, así que los números reales pueden ser algo mayores.</p>
    </>
  );
}
