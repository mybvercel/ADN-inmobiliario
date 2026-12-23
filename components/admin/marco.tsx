"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { salir } from "@/app/admin/acciones";
import { Logo } from "@/components/logo";

const I: Record<string, string> = {
  resumen: "M3 10.5 10 4l7 6.5M5 9v7h10V9",
  contactos: "M7.5 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 17c0-3 2.5-5 5.5-5s5.5 2 5.5 5M13.5 9.2a2.6 2.6 0 0 0 0-5.1M15 12.3c1.9.6 3 2.3 3 4.7",
  diagnosticos: "M6 3h8v3H6zM5 4.5H3.5v13h13v-13H15M6.5 10.5l1.5 1.5 2.5-3M12.5 11h2M6.5 14.5h8",
  reuniones: "M3 5h14v12H3zM3 9h14M7 3v4M13 3v4",
  visitas: "M3 17V3M3 17h14M6.5 13l3-4 3 2.5L17 6",
  mapa: "M10 3v2M10 15v2M3 10h2M15 10h2M10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  textos: "M4 5V3.5h12V5M10 3.5v13M7.5 16.5h5",
  recursos: "M4 3h8l4 4v10H4zM12 3v4h4M7 11h6M7 14h4",
};
const MENU = [
  { t: null, items: [["/admin", "Resumen", "resumen"]] },
  { t: "Personas", items: [["/admin/contactos", "Contactos", "contactos"], ["/admin/diagnosticos", "Diagnósticos", "diagnosticos"], ["/admin/reuniones", "Reuniones", "reuniones"]] },
  { t: "Uso de la web", items: [["/admin/visitas", "Visitas", "visitas"], ["/admin/mapa", "Mapa de calor", "mapa"]] },
  { t: "Editar la web", items: [["/admin/textos", "Textos", "textos"], ["/admin/recursos", "Recursos", "recursos"]] },
] as const;

export function Menu({ nuevos, abierto }: { nuevos: number; abierto: boolean }) {
  const ruta = usePathname();
  const movil = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (movil.current) movil.current.open = false;
  }, [ruta]);

  const lista = (
    <nav aria-label="Panel" className="flex-1 space-y-5">
      {MENU.map((g) => (
        <div key={g.t ?? "inicio"}>
          {g.t && <p className="mb-1 px-3 text-[13px] text-muted">{g.t}</p>}
          <ul className="space-y-0.5">
            {g.items.map(([href, t, ic]) => {
              const on = href === "/admin" ? ruta === href : ruta.startsWith(href);
              return (
                <li key={href}>
                  <Link href={href} aria-current={on ? "page" : undefined} className={`flex min-h-10 items-center gap-3 rounded-[9px] px-3 text-[14px] transition-colors ${on ? "bg-[#e4eef6] font-semibold text-ink" : "text-[#33475b] hover:bg-[#f1f5f8]"}`}>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={on ? "text-sky-deep" : "text-[#6b7d8f]"}><path d={I[ic]} /></svg>
                    {t}
                    {ic === "contactos" && nuevos > 0 && <span aria-label={`${nuevos} sin atender`} className="ml-auto rounded-full bg-sky-deep px-2 py-0.5 text-[12px] font-semibold text-white tabular-nums">{nuevos}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
  const pie = (
    <div className="mt-6 space-y-0.5 border-t border-line pt-3 text-[14px]">
      <a href="/" target="_blank" rel="noopener" className="flex min-h-10 items-center rounded-[9px] px-3 text-[#33475b] hover:bg-[#f1f5f8]">Ver la web ↗</a>
      {!abierto && (
        <form action={salir}><button className="flex min-h-10 w-full items-center rounded-[9px] px-3 text-left text-[#33475b] hover:bg-[#f1f5f8]">Cerrar sesión</button></form>
      )}
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-[236px] shrink-0 flex-col overflow-y-auto border-r border-line bg-white px-3 py-5 lg:flex">
        <Link href="/admin" className="mb-7 px-3 text-[24px] text-navy" aria-label="Panel de ADN"><Logo sub={false} /></Link>
        {lista}
        {pie}
      </aside>
      <details ref={movil} className="group sticky top-0 z-40 border-b border-line bg-white lg:hidden">
        <summary className="flex h-14 cursor-pointer list-none items-center justify-between px-5 [&::-webkit-details-marker]:hidden">
          <span className="flex text-[20px] text-navy"><Logo sub={false} /></span>
          <span className="flex items-center gap-2 text-[14px] font-semibold">
            {nuevos > 0 && <span className="rounded-full bg-sky-deep px-2 py-0.5 text-[12px] text-white">{nuevos}</span>}
            Menú <span aria-hidden className="transition-transform group-open:rotate-180">▾</span>
          </span>
        </summary>
        <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b border-line bg-white px-3 py-4 shadow-[0_24px_40px_-20px_rgb(11_37_64/0.35)]">{lista}{pie}</div>
      </details>
    </>
  );
}
