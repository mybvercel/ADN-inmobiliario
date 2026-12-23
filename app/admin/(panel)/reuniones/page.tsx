import type { Metadata } from "next";
import Link from "next/link";
import { Encabezado, Estado, Panel, Vacio } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";
import { contactos, hoyAR, type Contacto } from "@/lib/admin/metricas";
import { ESTADO } from "@/lib/admin/nombres";

export const metadata: Metadata = { title: "Reuniones" };

function Lista({ items }: { items: Contacto[] }) {
  const dias = Map.groupBy(items, (c) => c.turno?.slice(0, 10) ?? "");
  const titulo = (d: string) => {
    if (!d) return "Sin fecha";
    const t = new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${d}T12:00:00Z`));
    return t[0].toUpperCase() + t.slice(1);
  };
  return (
    <div className="space-y-6">
      {[...dias].map(([d, cs]) => (
        <div key={d} className="grid gap-2 md:grid-cols-[13rem_1fr] md:gap-6">
          <h3 className="pt-3 text-[14px] font-semibold">{titulo(d)}</h3>
          <ul className="divide-y divide-line">
            {cs.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/contactos?id=${c.id}`} className="-mx-2 grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 rounded-[8px] px-2 py-3 text-[14px] hover:bg-[#f1f5f8]">
                  <span className="font-semibold tabular-nums">{c.turno?.slice(11) ?? "—"}</span>
                  <span className="min-w-0"><span className="block truncate font-semibold">{c.nombre}</span><span className="block truncate text-[13px] text-muted">{c.turno ? c.inmobiliaria || c.whatsapp : c.desafio}</span></span>
                  <Estado id={c.estado} nombre={ESTADO[c.estado] ?? c.estado} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default async function Reuniones() {
  await exigirAdmin();
  const hoy = hoyAR();
  const todas = await contactos({ tipo: "reunion" });
  const orden = (a: Contacto, b: Contacto) => (a.turno ?? "9").localeCompare(b.turno ?? "9");
  const proximas = todas.filter((c) => (!c.turno || c.turno.slice(0, 10) >= hoy) && c.estado !== "descartado").sort(orden);
  const pasadas = todas.filter((c) => !proximas.includes(c)).sort((a, b) => orden(b, a));
  return (
    <>
      <Encabezado titulo="Reuniones" />
      <Panel titulo="Próximas">
        {proximas.length ? <Lista items={proximas} /> : (
          <Vacio titulo="No hay reuniones pedidas">Cuando alguien elija día y horario en la web, aparece acá ordenado por fecha. Son pedidos: hay que confirmarlos por WhatsApp.</Vacio>
        )}
      </Panel>
      {pasadas.length > 0 && <Panel titulo="Anteriores" className="mt-4"><Lista items={pasadas} /></Panel>}
    </>
  );
}
