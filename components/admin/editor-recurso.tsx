"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { borrarRecurso, guardarRecurso } from "@/app/admin/acciones";
import { textoABloques } from "@/lib/admin/formato";
import { TEMAS } from "@/lib/recursos";
import { EQUIPO } from "@/lib/site";
import { Panel, boton, botonFuerte, botonSuave, campo } from "./ui";

type Datos = { titulo: string; bajada: string; tema: string; formato: string; autor: string; cuerpo: string; incluye: string; enlace: string };

export function EditorRecurso({ slug, publicado, propio, original, recien, inicial }: { slug: string | null; publicado: boolean; propio: boolean; original: boolean; recien: boolean; inicial: Datos }) {
  const [d, setD] = useState(inicial);
  const [r, guardar, espera] = useActionState(guardarRecurso.bind(null, slug), null);
  const [borrar, setBorrar] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const poner = (k: keyof Datos) => (e: { target: { value: string } }) => setD((v) => ({ ...v, [k]: e.target.value }));
  const bloques = useMemo(() => textoABloques(d.cuerpo), [d.cuerpo]);
  const palabras = d.cuerpo.split(/\s+/).filter(Boolean).length;

  // Avisa si se cierra la pestaña con cambios sin guardar. React no vuelve a leer `inicial`, así que se compara con lo último guardado.
  const [guardado, setGuardado] = useState({ n: 0, d: inicial });
  if (r?.ok && r.n && r.n !== guardado.n) setGuardado({ n: r.n, d });
  const sucio = JSON.stringify(d) !== JSON.stringify(guardado.d);
  useEffect(() => {
    if (!sucio || espera) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [sucio, espera]);

  /** Agrega la marca al principio de los renglones seleccionados. */
  const marcar = (m: string) => {
    const t = area.current;
    if (!t) return;
    const ini = d.cuerpo.lastIndexOf("\n", t.selectionStart - 1) + 1;
    const fin = Math.max(t.selectionEnd, ini);
    const nuevo = d.cuerpo.slice(ini, fin).split("\n").map((l) => (l.startsWith(m) ? l : m + l)).join("\n");
    setD((v) => ({ ...v, cuerpo: v.cuerpo.slice(0, ini) + nuevo + v.cuerpo.slice(fin) }));
    requestAnimationFrame(() => { t.focus(); t.setSelectionRange(ini + nuevo.length, ini + nuevo.length); });
  };
  const etiqueta = "mb-1.5 block text-[14px] font-semibold";
  const autores = ["Equipo ADN", ...EQUIPO.map((s) => s.nombre)];

  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <form action={guardar} className="rounded-[14px] border border-line bg-white">
        <div className="space-y-5 p-5 md:p-6">
          <div><label htmlFor="titulo" className={etiqueta}>Título</label><input id="titulo" name="titulo" value={d.titulo} onChange={poner("titulo")} maxLength={110} required className={campo} /></div>
          <div><label htmlFor="bajada" className={etiqueta}>Resumen para la tarjeta</label><textarea id="bajada" name="bajada" rows={2} value={d.bajada} onChange={poner("bajada")} maxLength={220} className={campo} /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label htmlFor="tema" className={etiqueta}>Tema</label><select id="tema" name="tema" value={d.tema} onChange={poner("tema")} className={campo}>{TEMAS.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div><label htmlFor="formato" className={etiqueta}>Tipo</label><select id="formato" name="formato" value={d.formato} onChange={poner("formato")} className={campo}><option>Artículo</option><option>Descargable</option></select></div>
            <div><label htmlFor="autor" className={etiqueta}>Quién firma</label><select id="autor" name="autor" value={d.autor} onChange={poner("autor")} className={campo}>{[...new Set([...autores, d.autor])].map((a) => <option key={a}>{a}</option>)}</select></div>
          </div>
          {d.formato === "Descargable" && (
            <div className="space-y-4 rounded-[10px] bg-[#eef5fa] p-4">
              <div>
                <label htmlFor="enlace" className={etiqueta}>Enlace al archivo</label>
                <input id="enlace" name="enlace" type="url" value={d.enlace} onChange={poner("enlace")} placeholder="https://drive.google.com/…" className={campo} />
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">Subí el PDF a Google Drive, compartilo con «cualquier persona con el enlace» y pegalo acá. La persona deja su mail y lo abre.</p>
              </div>
              <div><label htmlFor="incluye" className={etiqueta}>Qué trae adentro, uno por renglón</label><textarea id="incluye" name="incluye" rows={3} value={d.incluye} onChange={poner("incluye")} className={campo} /></div>
            </div>
          )}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="cuerpo" className="text-[14px] font-semibold">Contenido</label>
              <span className="flex gap-1.5">
                <button type="button" onClick={() => marcar("## ")} className="rounded-[8px] border border-line px-2.5 py-1 text-[13px] font-semibold hover:border-ink">Subtítulo</button>
                <button type="button" onClick={() => marcar("- ")} className="rounded-[8px] border border-line px-2.5 py-1 text-[13px] font-semibold hover:border-ink">Lista</button>
              </span>
            </div>
            <textarea ref={area} id="cuerpo" name="cuerpo" rows={16} value={d.cuerpo} onChange={poner("cuerpo")} maxLength={30000} className={`${campo} leading-relaxed`} />
            <p className="mt-1.5 text-[13px] text-muted">Dejá un renglón en blanco entre párrafos. {palabras} palabras, {Math.max(1, Math.round(palabras / 200))} min de lectura.</p>
          </div>
        </div>
        <div className="sticky bottom-0 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-b-[14px] border-t border-line bg-white px-5 py-3.5 md:px-6">
          <button name="estado" value="publicado" disabled={espera} className={botonFuerte}>{espera ? "Guardando…" : publicado ? "Publicar cambios" : "Publicar"}</button>
          <button name="estado" value="borrador" disabled={espera} className={botonSuave}>{publicado ? "Sacar de la web" : "Guardar borrador"}</button>
          <span role="status" className={`text-[14px] ${r && !r.ok ? "text-flag" : "text-muted"}`}>{r && !r.ok ? r.msg : sucio ? "Cambios sin guardar" : (r?.msg ?? (recien ? "Guardado" : ""))}</span>
          {slug && publicado && <a href={`/recursos/${slug}`} target="_blank" rel="noopener" className="ml-auto text-[14px] font-semibold text-sky-deep hover:underline">Ver en la web ↗</a>}
        </div>
      </form>

      <div className="space-y-4 xl:sticky xl:top-6">
        <Panel titulo="Vista previa" className="xl:max-h-[calc(100dvh-10rem)] xl:overflow-y-auto">
          <article>
            <p className="text-[13px] text-muted">{d.tema} · Por {d.autor}</p>
            <h2 className="font-display mt-2 text-[1.8rem] leading-tight break-words">{d.titulo || <span className="text-[#8a99a8]">El título</span>}</h2>
            <p className="mt-3 text-[1.1rem] leading-snug">{d.bajada || <span className="text-[#8a99a8]">El resumen que se ve en la tarjeta</span>}</p>
            <div className="mt-6 space-y-4 text-[15px] leading-[1.75] break-words">
              {bloques.map((b, i) => (
                <div key={i}>
                  {b.h && <h3 className="font-display mt-6 text-[1.3rem]">{b.h}</h3>}
                  {b.p && <p>{b.p}</p>}
                  {b.lista && <ul className="space-y-2">{b.lista.map((l, j) => <li key={j} className="flex gap-3"><span aria-hidden className="mt-[0.65em] h-2 w-2 shrink-0 rounded-full bg-turq" />{l}</li>)}</ul>}
                </div>
              ))}
            </div>
          </article>
        </Panel>
        {slug && propio && (
          <Panel>
            {borrar ? (
              <>
                <p className="text-[14px]">{original ? "¿Descartar tus cambios y volver al texto original?" : "¿Borrar este recurso?"} No se puede recuperar.</p>
                <div className="mt-3 flex gap-2">
                  <form action={borrarRecurso.bind(null, slug)}><button className={`${boton} bg-flag text-white`}>{original ? "Sí, volver al original" : "Sí, borrar"}</button></form>
                  <button type="button" onClick={() => setBorrar(false)} className={botonSuave}>Cancelar</button>
                </div>
              </>
            ) : <button type="button" onClick={() => setBorrar(true)} className="text-[14px] font-semibold text-flag hover:underline">{original ? "Volver al texto original" : "Borrar recurso"}</button>}
          </Panel>
        )}
      </div>
    </div>
  );
}
