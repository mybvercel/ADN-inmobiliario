"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { borrarContacto, cambiarEstado, guardarNotas } from "@/app/admin/acciones";
import type { Contacto } from "@/lib/admin/metricas";
import { ESTADOS, TIPO, fecha } from "@/lib/admin/nombres";
import { boton, botonFuerte, botonSuave, campo } from "./ui";

/** Deja el número como lo pide WhatsApp: 549 + área + número. */
function paraWhatsApp(n: string) {
  let d = n.replace(/\D/g, "").replace(/^00/, "");
  if (d.startsWith("549")) return d;
  if (d.startsWith("54")) return `549${d.slice(2)}`;
  d = d.replace(/^0/, "");
  if (d.length === 12 || d.length === 11) d = d.replace(/^(\d{2,4}?)15(\d{6,8})$/, "$1$2");
  return d.length === 10 ? `549${d}` : d;
}

export function FichaContacto({ c, respuestas, cerrar }: { c: Contacto; respuestas: { q: string; a: string }[]; cerrar: string }) {
  const [estado, setEstado] = useState(c.estado);
  const [guardando, mover] = useTransition();
  const [nota, guardar, espera] = useActionState(guardarNotas.bind(null, c.id), null);
  const [borrar, setBorrar] = useState(false);
  const [error, setError] = useState("");
  const nombre = c.nombre?.split(" ")[0];

  const cambiar = (nuevo: string) => {
    const previo = estado;
    setEstado(nuevo);
    setError("");
    mover(async () => {
      const r = await cambiarEstado(c.id, nuevo).catch(() => null);
      if (!r?.ok) {
        setEstado(previo);
        setError("No se pudo guardar el estado. Probá de nuevo.");
      }
    });
  };

  return (
    <aside aria-label={`Ficha de ${c.nombre || c.email}`} className="rounded-[14px] border border-line bg-white p-5 max-xl:order-1 md:p-6 xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-[1.3rem] leading-tight break-words">{c.nombre || c.email}</h2>
          {c.inmobiliaria && <p className="mt-1 text-[14px] text-muted">{c.inmobiliaria}</p>}
        </div>
        <Link href={cerrar} scroll={false} aria-label="Cerrar ficha" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-[18px] leading-none hover:border-ink">×</Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {c.whatsapp && (
          <a href={`https://wa.me/${paraWhatsApp(c.whatsapp)}?text=${encodeURIComponent(`¡Hola${nombre ? ` ${nombre}` : ""}! Te escribimos de ADN Inmobiliario.`)}`} target="_blank" rel="noopener" onClick={() => estado === "nuevo" && cambiar("contactado")} className={botonFuerte}>
            Escribir por WhatsApp
          </a>
        )}
        {c.email && <a href={`mailto:${c.email}`} className={botonSuave}>Mandar un mail</a>}
      </div>

      <label className="mt-5 block text-[14px] font-semibold">
        Estado
        <select value={estado} disabled={guardando} onChange={(e) => cambiar(e.target.value)} className={`${campo} mt-1.5 font-normal`}>
          {ESTADOS.map((e) => <option key={e.id} value={e.id}>{e.t}</option>)}
        </select>
      </label>
      {error && <p role="alert" className="mt-1.5 text-[13px] text-flag">{error}</p>}

      <dl className="mt-5 divide-y divide-line border-y border-line text-[14px]">
        {([["Llegó por", TIPO[c.tipo]], ["Fecha", fecha(c.creado)], ["WhatsApp", c.whatsapp], ["Mail", c.email], ["Equipo", c.equipo], ["Rol", c.rol], ["Recurso", c.recurso?.replace(/-/g, " ")], ["Puntaje", c.puntaje === null ? null : `${c.puntaje} de 100`]] as const)
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="min-w-0 text-right break-words select-all">{v}</dd></div>
          ))}
      </dl>

      {respuestas.length > 0 ? (
        <details open className="mt-5">
          <summary className="cursor-pointer text-[14px] font-semibold">Respuestas del diagnóstico</summary>
          <ol className="mt-3 space-y-3 text-[14px]">
            {respuestas.map((r) => <li key={r.q}><p className="text-[13px] leading-snug text-muted">{r.q}</p><p className="mt-0.5 font-semibold">{r.a}</p></li>)}
          </ol>
        </details>
      ) : (
        c.desafio && <p className="mt-5 text-[14px] leading-relaxed whitespace-pre-line">{c.desafio}</p>
      )}

      <form action={guardar} className="mt-5">
        <label htmlFor="notas" className="mb-1.5 block text-[14px] font-semibold">Notas del equipo</label>
        <textarea id="notas" name="notas" rows={4} maxLength={4000} defaultValue={c.notas ?? ""} placeholder="Qué hablaron, qué le interesa, cuándo volver a escribirle" className={campo} />
        <div className="mt-2 flex items-center gap-3">
          <button disabled={espera} className={botonSuave}>{espera ? "Guardando…" : "Guardar nota"}</button>
          <span role="status" className="text-[13px] text-muted">{!espera && nota?.msg}</span>
        </div>
      </form>

      <div className="mt-6 border-t border-line pt-4 text-[14px]">
        {borrar ? (
          <div>
            <p>¿Borrar este contacto y sus respuestas? No se puede recuperar.</p>
            <div className="mt-3 flex gap-2">
              <form action={borrarContacto.bind(null, c.id)}><button className={`${boton} bg-flag text-white`}>Sí, borrar</button></form>
              <button type="button" onClick={() => setBorrar(false)} className={botonSuave}>Cancelar</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setBorrar(true)} className="font-semibold text-flag hover:underline">Borrar contacto</button>
        )}
      </div>
    </aside>
  );
}
