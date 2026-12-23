import type { Metadata } from "next";
import Link from "next/link";
import { FichaContacto } from "@/components/admin/ficha";
import { Encabezado, Estado, Panel, Vacio, botonSuave, campo } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";
import { contactos, respuestas, type Contacto } from "@/lib/admin/metricas";
import { ESTADO, ESTADOS, TIPO, fecha, hace } from "@/lib/admin/nombres";
import { leer } from "@/lib/db";

export const metadata: Metadata = { title: "Contactos" };
const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || "";

export default async function Contactos({ searchParams }: PageProps<"/admin/contactos">) {
  await exigirAdmin();
  const sp = await searchParams;
  const f = { q: uno(sp.q), tipo: uno(sp.tipo) in TIPO ? uno(sp.tipo) : "", estado: uno(sp.estado) in ESTADO ? uno(sp.estado) : "" };
  const id = Number(uno(sp.id)) || 0;
  const [lista, [total], [abierto]] = await Promise.all([
    contactos(f, 300),
    leer<{ n: number }>("SELECT COUNT(*) n FROM leads"),
    id ? leer<Contacto>("SELECT * FROM leads WHERE id = ?", [id]) : Promise.resolve([] as Contacto[]),
  ]);
  const con = (extra: Record<string, string>) => {
    const p = new URLSearchParams(Object.entries({ ...f, ...extra }).filter(([, v]) => v));
    return `/admin/contactos${p.size ? `?${p}` : ""}`;
  };
  const filtrado = Boolean(f.q || f.tipo || f.estado);

  return (
    <>
      <Encabezado titulo="Contactos">
        {total.n > 0 && <a href={`/admin/exportar?${new URLSearchParams(Object.entries(f).filter(([, v]) => v))}`} download className={botonSuave}>Descargar para Excel</a>}
      </Encabezado>

      {total.n === 0 ? (
        <Panel>
          <Vacio titulo="Todavía no hay contactos">
            Acá van a quedar el nombre, la inmobiliaria, el mail y el WhatsApp de cada persona que haga el diagnóstico, pida una reunión, baje un recurso o se suscriba al newsletter.
          </Vacio>
        </Panel>
      ) : (
        <>
          <form className="mb-4 flex flex-wrap gap-2.5" action="/admin/contactos">
            <input type="search" name="q" defaultValue={f.q} placeholder="Nombre, inmobiliaria, mail o teléfono" aria-label="Buscar" className={`${campo} min-w-full flex-1 md:min-w-[260px] text-[14px]`} />
            <select name="tipo" defaultValue={f.tipo} aria-label="Origen" className={`${campo} w-auto! min-w-0 flex-1 text-[14px] md:flex-none`}>
              <option value="">Todos los orígenes</option>
              {Object.entries(TIPO).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
            </select>
            <select name="estado" defaultValue={f.estado} aria-label="Estado" className={`${campo} w-auto! min-w-0 flex-1 text-[14px] md:flex-none`}>
              <option value="">Todos los estados</option>
              {ESTADOS.map((e) => <option key={e.id} value={e.id}>{e.t}</option>)}
            </select>
            <button className={botonSuave}>Filtrar</button>
            {filtrado && <Link href="/admin/contactos" className="self-center px-1 text-[14px] font-semibold text-sky-deep hover:underline">Limpiar</Link>}
          </form>

          <div className={`grid items-start gap-4 ${abierto ? "xl:grid-cols-[minmax(0,1fr)_400px]" : ""}`}>
            <Panel className={`overflow-hidden p-0! ${abierto ? "max-xl:order-2" : ""}`}>
              {lista.length ? (
                <ul className="divide-y divide-line">
                  {lista.map((c) => (
                    <li key={c.id}>
                      <Link href={con({ id: String(c.id) })} scroll={false} aria-current={c.id === id ? "true" : undefined}
                        className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 px-5 py-3.5 text-[14px] transition-colors ${abierto ? "" : "md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_8rem_9rem_6rem]"} ${c.id === id ? "bg-[#e4eef6]" : "hover:bg-[#f8fafc]"}`}>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{c.nombre || c.email || "Sin nombre"}</span>
                          <span className="block truncate text-[13px] text-muted">{c.inmobiliaria || TIPO[c.tipo]}</span>
                        </span>
                        <span className={`truncate text-muted ${abierto ? "hidden" : "hidden md:block"}`}>{c.whatsapp || c.email}</span>
                        <span className={abierto ? "hidden" : "hidden md:block"}>{TIPO[c.tipo]}</span>
                        <span className="text-right md:text-left"><Estado id={c.estado} nombre={ESTADO[c.estado] ?? c.estado} /></span>
                        <span className={`text-right text-[13px] text-muted ${abierto ? "hidden" : "hidden md:block"}`} title={fecha(c.creado)}>{hace(c.creado)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-5"><Vacio titulo="Ningún contacto coincide con la búsqueda">Probá con menos letras o sacá un filtro.</Vacio></div>
              )}
            </Panel>
            {abierto && <FichaContacto key={abierto.id} c={abierto} respuestas={respuestas(abierto.desafio)} cerrar={con({})} />}
          </div>
          {lista.length === 300 && <p className="mt-3 text-[13px] text-muted">Se muestran los 300 más nuevos. Usá el buscador para encontrar anteriores.</p>}
        </>
      )}
    </>
  );
}
