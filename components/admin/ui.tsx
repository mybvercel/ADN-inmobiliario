import Link from "next/link";
import type { ReactNode } from "react";
import { RANGOS, num } from "@/lib/admin/nombres";

export function Encabezado({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h1 className="font-display text-[1.6rem] leading-tight md:text-[1.8rem]">{titulo}</h1>
      {children}
    </div>
  );
}

export function Rango({ dias, base, extra = {} }: { dias: number; base: string; extra?: Record<string, string> }) {
  return (
    <nav aria-label="Período" className="flex rounded-[10px] border border-line bg-white p-1 text-[13px] font-semibold">
      {RANGOS.map((r) => (
        <Link key={r} href={`${base}?${new URLSearchParams({ ...extra, dias: String(r) })}`} scroll={false} aria-current={r === dias ? "true" : undefined}
          className={`rounded-[7px] px-3 py-1.5 transition-colors ${r === dias ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>
          {r} días
        </Link>
      ))}
    </nav>
  );
}

export function Panel({ titulo, accion, children, className = "" }: { titulo?: string; accion?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-[14px] border border-line bg-white p-5 md:p-6 ${className}`}>
      {titulo && (
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-[15px] font-semibold">{titulo}</h2>
          {accion}
        </div>
      )}
      {children}
    </section>
  );
}

/** Pantalla sin datos: dice qué va a aparecer y qué hacer para que aparezca. */
export function Vacio({ titulo, children, accion }: { titulo: string; children?: ReactNode; accion?: ReactNode }) {
  return (
    <div className="flex min-h-[150px] flex-col items-start justify-center rounded-[10px] border border-dashed border-[#c3d0dc] bg-[#f8fafc] px-5 py-6">
      <p className="text-[15px] font-semibold">{titulo}</p>
      {children && <div className="mt-1.5 max-w-[52ch] text-[14px] leading-relaxed text-muted">{children}</div>}
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  );
}

export function Cifra({ nombre, valor, antes, dias, href, sufijo = "" }: { nombre: string; valor: number; antes: number; dias: number; href: string; sufijo?: string }) {
  const dif = antes ? Math.round(((valor - antes) / antes) * 100) : null;
  return (
    <Link href={href} className="group block bg-white p-5 transition-colors hover:bg-[#f8fafc] md:p-6">
      <span className="text-[14px] text-muted">{nombre}</span>
      <span className="font-display mt-1 block text-[2.1rem] leading-none">{num(valor)}{sufijo}</span>
      <span className="mt-2.5 block text-[13px] text-muted">
        {dif === null ? (valor ? `Sin datos de los ${dias} días anteriores` : "Todavía sin registros") : (
          <>
            <span className={`font-semibold ${dif > 0 ? "text-[#0a7a4b]" : dif < 0 ? "text-flag" : "text-ink"}`}>{dif > 0 ? "▲ +" : dif < 0 ? "▼ " : ""}{num(dif)} %</span> contra los {dias} días anteriores
          </>
        )}
      </span>
    </Link>
  );
}

/** Lista con barras: para comparar categorías, el largo se lee más rápido que una torta. */
export function Barras({ filas, total, vacio }: { filas: { k: string; n: number; href?: string; extra?: string }[]; total?: number; vacio: ReactNode }) {
  if (!filas.length) return vacio;
  const max = Math.max(...filas.map((f) => f.n), 1);
  const suma = total ?? filas.reduce((s, f) => s + f.n, 0);
  return (
    <ul className="space-y-3">
      {filas.map((f) => (
        <li key={f.k} title={`${f.k}: ${num(f.n)}`}>
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="min-w-0 truncate">{f.href ? <Link href={f.href} className="hover:text-sky-deep hover:underline">{f.k}</Link> : f.k}</span>
            <span className="shrink-0 tabular-nums">
              {f.extra && <span className="mr-3 text-[13px] text-muted">{f.extra}</span>}
              <span className="font-semibold">{num(f.n)}</span>
              <span className="ml-1 inline-block w-12 text-right whitespace-nowrap text-[13px] text-muted">{suma ? Math.round((f.n / suma) * 100) : 0} %</span>
            </span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-r-[4px] bg-[#e9eff4]">
            <div className="h-full rounded-r-[4px] bg-sky-deep" style={{ width: `${(f.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Embudo({ pasos }: { pasos: { t: string; n: number }[] }) {
  const max = Math.max(pasos[0]?.n ?? 0, 1);
  return (
    <ol className="space-y-4">
      {pasos.map((p, i) => {
        const previo = i ? pasos[i - 1].n : 0;
        return (
          <li key={p.t}>
            <div className="flex items-baseline justify-between gap-3 text-[14px]">
              <span>{p.t}</span>
              <span className="shrink-0 whitespace-nowrap tabular-nums">
                {i > 0 && previo > 0 && <span className="mr-3 text-[13px] text-muted">{Math.round((p.n / previo) * 100)} % del anterior</span>}
                <span className="font-semibold">{num(p.n)}</span>
              </span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-r-[4px] bg-[#e9eff4]">
              <div className="h-full rounded-r-[4px] bg-sky-deep" style={{ width: `${(p.n / max) * 100}%` }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const TONO: Record<string, string> = {
  nuevo: "bg-sky-deep", contactado: "bg-[#c98500]", en_curso: "bg-[#6a4fc4]", cliente: "bg-[#0a7a4b]", descartado: "bg-[#8a99a8]",
};
export function Estado({ id, nombre }: { id: string; nombre: string }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className={`h-2 w-2 rounded-full ${TONO[id] ?? "bg-line"}`} />
      {nombre}
    </span>
  );
}

export const boton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-[14px] font-semibold transition-colors disabled:opacity-50";
export const botonFuerte = `${boton} bg-ink text-white hover:bg-ink-2`;
export const botonSuave = `${boton} border border-line bg-white hover:border-ink`;
export const campo = "w-full rounded-[10px] border border-[#c3d0dc] bg-white px-3 py-2.5 text-[15px] placeholder:text-[#738394] focus:border-sky-deep focus:outline-none focus:ring-2 focus:ring-sky/30";
