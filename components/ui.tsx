/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import type { Recurso } from "@/lib/recursos";
import { FOTOS, FOTO_TEMA, foto } from "@/lib/fotos";

/** Marcador visible de dato que tiene que aportar ADN. Buscar "DATO REAL REQUERIDO" para listarlos. */
export function Dato({ children }: { children: ReactNode }) {
  return <span className="dato">DATO REAL REQUERIDO: {children}</span>;
}

export function Eyebrow({ children, ink = false }: { children: ReactNode; ink?: boolean }) {
  return (
    <p className={`text-[15px] font-semibold ${ink ? "text-sky" : "text-sky-deep"}`}>{children}</p>
  );
}

export function FaqList({ items }: { items: { q: string; a: string; dato?: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex items-start justify-between gap-6 py-5 text-[15px] font-semibold leading-snug transition-colors duration-200 hover:text-sky-deep">
            {f.q}
            <span aria-hidden className="chev mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-lg leading-none">+</span>
          </summary>
          <div className="pb-6 pr-10 text-[14px] leading-relaxed text-muted">
            <p>{f.a}</p>
            {f.dato && (
              <p className="mt-2">
                <Dato>{f.dato}</Dato>
              </p>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

const ICONO: Record<Recurso["formato"], string> = {
  Artículo: "Leer",
  Descargable: "Descargar",
};

export function ResourceCard({ r }: { r: Recurso }) {
  return (
    <Link
      href={`/recursos/${r.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-white transition-[border-color,box-shadow] duration-300 ease-[var(--ease-out)] hover:border-ink hover:shadow-[0_18px_40px_-24px_rgb(11_37_64/0.45)]"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-ink">
        <span aria-hidden className="absolute -right-6 -bottom-6 z-10 h-16 w-16 rounded-full bg-turq" />
        <img src={foto(FOTO_TEMA[r.tema] ?? FOTOS.oficina, 700)} alt="" loading="lazy" className="bw h-full w-full object-cover opacity-85 transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-[1.3rem]">{r.titulo}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{r.bajada}</p>
        <span className="mt-auto pt-6 text-[15px] font-semibold">
          {ICONO[r.formato]} · {r.minutos} min <span className="inline-block transition-transform duration-200 ease-[var(--ease-out)] group-hover:translate-x-1">⟶</span>
        </span>
      </div>
    </Link>
  );
}
