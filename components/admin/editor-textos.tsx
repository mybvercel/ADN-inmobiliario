"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { deshacerCambio, guardarTextos } from "@/app/admin/acciones";
import type { GrupoTextos } from "@/lib/textos";
import { Panel, Vacio, botonFuerte, botonSuave, campo } from "./ui";

type Props = {
  grupo: GrupoTextos;
  valores: Record<string, string>;
  secciones: { id: string; nombre: string; cambiada: boolean }[];
  historial: { id: number; cuando: string; donde: string; antes: string; despues: string }[];
};

export function EditorTextos({ grupo, valores, secciones, historial }: Props) {
  const [borrador, setBorrador] = useState<Record<string, string>>({});
  const [r, guardar, espera] = useActionState(guardarTextos, null);
  const [deshecho, setDeshecho] = useState("");
  const [deshaciendo, deshacer] = useTransition();
  const [visto, setVisto] = useState<number | undefined>();
  const [recarga, setRecarga] = useState(0);

  // Al publicar, se vacía el borrador y se vuelve a cargar la vista previa.
  if (r?.ok && r.n !== visto) {
    setVisto(r.n);
    setBorrador({});
    setRecarga((n) => n + 1);
  }

  const valor = (k: string) => borrador[k] ?? valores[k];
  const pendientes = grupo.campos.filter((c) => valor(c.clave) !== valores[c.clave]);
  const pasado = grupo.campos.some((c) => valor(c.clave).length > c.max || !valor(c.clave).trim());

  useEffect(() => {
    if (!pendientes.length) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [pendientes.length]);

  return (
    <>
      <nav aria-label="Sección de la web" className="-mx-5 mb-4 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {secciones.map((s) => (
          <Link key={s.id} href={`/admin/textos?seccion=${s.id}`} scroll={false} aria-current={s.id === grupo.id ? "true" : undefined}
            onClick={(e) => pendientes.length && s.id !== grupo.id && !window.confirm("Hay cambios sin publicar en esta sección. ¿Salir igual?") && e.preventDefault()}
            className={`flex min-h-10 items-center gap-2 rounded-[10px] border px-3.5 text-[14px] font-semibold whitespace-nowrap ${s.id === grupo.id ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:border-ink hover:text-ink"}`}>
            {s.nombre}
            {s.cambiada && <span title="Tiene textos cambiados" className="h-1.5 w-1.5 rounded-full bg-turq" />}
          </Link>
        ))}
      </nav>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,430px)]">
        <form action={guardar} className="rounded-[14px] border border-line bg-white">
          <div className="space-y-5 p-5 md:p-6">
            {grupo.nota && <p className="rounded-[10px] bg-[#eef5fa] px-4 py-3 text-[14px] leading-relaxed">{grupo.nota}</p>}
            {grupo.campos.map((c) => {
              const v = valor(c.clave);
              const largo = v.length > c.max;
              return (
                <div key={c.clave}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <label htmlFor={c.clave} className="text-[14px] font-semibold">{c.nombre}</label>
                    <span className="flex shrink-0 items-baseline gap-3 text-[13px]">
                      {v !== c.def && <button type="button" onClick={() => setBorrador((b) => ({ ...b, [c.clave]: c.def }))} className="font-semibold text-sky-deep hover:underline">Volver al original</button>}
                      <span className={`tabular-nums ${largo ? "font-semibold text-flag" : "text-muted"}`}>{v.length}/{c.max}</span>
                    </span>
                  </div>
                  {c.largo ? (
                    <textarea id={c.clave} name={c.clave} rows={c.max > 200 ? 4 : 2} value={v} onChange={(e) => setBorrador((b) => ({ ...b, [c.clave]: e.target.value }))} aria-invalid={largo} className={campo} />
                  ) : (
                    <input id={c.clave} name={c.clave} value={v} onChange={(e) => setBorrador((b) => ({ ...b, [c.clave]: e.target.value }))} aria-invalid={largo} className={campo} />
                  )}
                </div>
              );
            })}
          </div>
          <div className="sticky bottom-0 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-b-[14px] border-t border-line bg-white px-5 py-3.5 md:px-6">
            <button disabled={espera || !pendientes.length || pasado} className={botonFuerte}>{espera ? "Publicando…" : "Publicar cambios"}</button>
            {pendientes.length > 0 && <button type="button" onClick={() => setBorrador({})} className={botonSuave}>Descartar</button>}
            <span role="status" className={`text-[14px] ${r && !r.ok ? "text-flag" : "text-muted"}`}>
              {pasado ? "Hay un texto vacío o demasiado largo" : pendientes.length ? `${pendientes.length} sin publicar` : r?.msg}
            </span>
          </div>
        </form>

        <div className="space-y-4 xl:sticky xl:top-6">
          <Vista key={recarga} ancla={grupo.ancla} />
          <Panel titulo="Últimos cambios">
            {historial.length ? (
              <ul className="max-h-[300px] divide-y divide-line overflow-y-auto">
                {historial.map((h) => (
                  <li key={h.id} className="py-3 text-[14px]">
                    <div className="flex items-baseline justify-between gap-3 text-[13px] text-muted"><span>{h.donde}</span><span className="shrink-0">{h.cuando}</span></div>
                    <p className="mt-1 break-words"><del className="text-muted">{h.antes}</del></p>
                    <p className="break-words">{h.despues}</p>
                    <button type="button" disabled={deshaciendo} onClick={() => deshacer(async () => { const x = await deshacerCambio(h.id).catch(() => null); setDeshecho(x?.msg ?? "No se pudo deshacer"); setBorrador({}); setRecarga((n) => n + 1); })} className="mt-1 text-[13px] font-semibold text-sky-deep hover:underline disabled:opacity-50">Volver al de antes</button>
                  </li>
                ))}
              </ul>
            ) : <Vacio titulo="Todavía no se cambió ningún texto">Cada cambio queda anotado acá, con el texto anterior, para poder volver atrás.</Vacio>}
            <p role="status" className="mt-2 text-[13px] text-muted">{deshecho}</p>
          </Panel>
        </div>
      </div>
    </>
  );
}

/** La web publicada, en tamaño celular y parada en la sección que se está editando. */
function Vista({ ancla }: { ancla: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const marco = useRef<HTMLIFrameElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    if (caja.current) ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);
  const ubicar = () => {
    const d = marco.current?.contentDocument;
    if (!d) return;
    d.querySelectorAll<HTMLElement>("[data-reveal]").forEach((e) => (e.dataset.reveal = "done"));
    if (ancla) d.getElementById(ancla)?.scrollIntoView({ behavior: "instant" });
  };
  const esc = w ? Math.min(1, w / 390) : 0;
  return (
    <Panel titulo="Así está publicado" accion={<a href={ancla ? `/#${ancla}` : "/"} target="_blank" rel="noopener" className="text-[13px] font-semibold text-sky-deep hover:underline">Abrir la web ↗</a>} className="hidden xl:block">
      <div ref={caja} className="mx-auto max-w-[390px]">
        <div className="overflow-hidden rounded-[12px] border border-line" style={{ height: 460 }}>
          <iframe ref={marco} src="/" onLoad={ubicar} title="Vista de la web publicada" className="origin-top-left border-0" style={{ width: 390, height: esc ? 460 / esc : 460, transform: `scale(${esc || 1})` }} />
        </div>
      </div>
    </Panel>
  );
}
