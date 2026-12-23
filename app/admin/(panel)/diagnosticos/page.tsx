import type { Metadata } from "next";
import Link from "next/link";
import { Barras, Encabezado, Panel, Rango, Vacio } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";
import { abandono, contactos, hoyAR, respuestas } from "@/lib/admin/metricas";
import { hace, leerRango, num } from "@/lib/admin/nombres";

export const metadata: Metadata = { title: "Diagnósticos" };
const PREGUNTAS = ["Equipo", "Exclusividad", "Precio", "Indicadores", "Autonomía", "Prioridad"];

export default async function Diagnosticos({ searchParams }: PageProps<"/admin/diagnosticos">) {
  await exigirAdmin();
  const dias = leerRango((await searchParams).dias);
  const limite = Date.parse(`${hoyAR()}T03:00:00Z`) - (dias - 1) * 864e5;
  const [todos, ab] = await Promise.all([contactos({ tipo: "diagnostico" }), abandono(dias)]);
  const lista = todos.filter((c) => Date.parse(`${c.creado.replace(" ", "T")}Z`) >= limite);
  const conPuntaje = lista.filter((c) => c.puntaje !== null);
  const promedio = conPuntaje.length ? Math.round(conPuntaje.reduce((s, c) => s + c.puntaje!, 0) / conPuntaje.length) : null;

  // Reparto de respuestas por pregunta, en el orden del formulario.
  const porPregunta = new Map<string, Map<string, number>>();
  for (const c of [...lista].reverse()) for (const r of respuestas(c.desafio)) {
    const m = porPregunta.get(r.q) ?? new Map<string, number>();
    m.set(r.a, (m.get(r.a) ?? 0) + 1);
    porPregunta.set(r.q, m);
  }

  const inicio = ab.get(0) ?? 0;
  const camino = [{ t: "Empezaron", n: inicio }, ...PREGUNTAS.map((t, i) => ({ t: `Respondieron ${i + 1}. ${t}`, n: ab.get(i + 1) ?? 0 })), { t: "Dejaron sus datos", n: ab.get(7) ?? 0 }];
  const caidas = camino.slice(1).map((p, i) => ({ t: p.t, pierde: camino[i].n - p.n }));
  const peor = caidas.reduce((a, b) => (b.pierde > a.pierde ? b : a), caidas[0]);

  return (
    <>
      <Encabezado titulo="Diagnósticos"><Rango dias={dias} base="/admin/diagnosticos" /></Encabezado>
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Panel titulo="Dónde abandonan">
          {inicio ? (
            <>
              <Barras filas={camino.map((p) => ({ k: p.t, n: p.n }))} total={inicio} vacio={null} />
              {peor.pierde > 0 && <p className="mt-5 border-t border-line pt-4 text-[14px]">Donde más gente se pierde: antes de llegar a <strong className="font-semibold">«{peor.t}»</strong>. Ahí se {peor.pierde === 1 ? "fue 1 persona" : `fueron ${num(peor.pierde)} personas`}.</p>}
            </>
          ) : <Vacio titulo="Nadie empezó el diagnóstico en este período">Vas a ver cuántas personas responden cada pregunta y en cuál se van.</Vacio>}
        </Panel>
        <Panel titulo="Puntaje de las inmobiliarias">
          {promedio === null ? <Vacio titulo="Sin puntajes todavía">Cuanto más bajo el puntaje, más necesita ordenar esa oficina.</Vacio> : (
            <>
              <p className="font-display text-[2.6rem] leading-none">{promedio}<span className="ml-2 font-sans text-[15px] font-normal tracking-normal text-muted">de 100, en promedio</span></p>
              <div className="mt-6">
                <Barras vacio={null} filas={([["Urgente (0 a 41)", 0, 41], ["A ordenar (42 a 82)", 42, 82], ["Fuerte (83 a 100)", 83, 100]] as const).map(([k, a, b]) => ({ k, n: conPuntaje.filter((c) => c.puntaje! >= a && c.puntaje! <= b).length }))} />
              </div>
            </>
          )}
        </Panel>
      </div>

      {porPregunta.size > 0 && (
        <Panel titulo="Qué responden" className="mt-4">
          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {[...porPregunta].map(([q, m]) => (
              <div key={q}>
                <h3 className="mb-3 text-[14px] leading-snug font-semibold">{q}</h3>
                <Barras vacio={null} filas={[...m].map(([k, n]) => ({ k: k === "—" ? "Sin responder" : k, n })).sort((a, b) => b.n - a.n)} />
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel titulo="Diagnósticos recibidos" className="mt-4">
        {lista.length ? (
          <ul className="-mx-2 divide-y divide-line">
            {lista.slice(0, 100).map((c) => (
              <li key={c.id}>
                <Link href={`/admin/contactos?id=${c.id}`} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-5 rounded-[8px] px-2 py-3 text-[14px] hover:bg-[#f1f5f8]">
                  <span className="min-w-0"><span className="block truncate font-semibold">{c.nombre}</span><span className="block truncate text-[13px] text-muted">{c.inmobiliaria}</span></span>
                  <span className="tabular-nums">{c.puntaje === null ? "—" : `${c.puntaje} de 100`}</span>
                  <span className="w-20 text-right text-[13px] text-muted">{hace(c.creado)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <Vacio titulo="Todavía no llegó ningún diagnóstico en este período">Cada uno queda con sus respuestas, su puntaje y un botón para escribirle por WhatsApp.</Vacio>}
      </Panel>
    </>
  );
}
