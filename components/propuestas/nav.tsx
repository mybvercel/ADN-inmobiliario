import Link from "next/link";
import { PROPUESTAS } from "@/lib/propuestas";

/** Barra flotante para pasar de una propuesta a otra. No es parte del diseño. */
export function PropuestaNav({ n }: { n: number }) {
  const prev = n > 1 ? n - 1 : PROPUESTAS.length;
  const next = n < PROPUESTAS.length ? n + 1 : 1;
  return (
    <nav
      aria-label="Propuestas"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/85 p-1 text-[13px] whitespace-nowrap text-white shadow-lg backdrop-blur"
      style={{ fontFamily: "system-ui, sans-serif" }}
    >
      <Link href={`/propuestas/${prev}`} className="rounded-full px-3 py-2 hover:bg-white/15" aria-label="Propuesta anterior">
        ←
      </Link>
      <Link href="/propuestas" className="rounded-full px-3 py-2 hover:bg-white/15">
        {n}/{PROPUESTAS.length} · {PROPUESTAS[n - 1].nombre}
      </Link>
      <Link href={`/propuestas/${next}`} className="rounded-full px-3 py-2 hover:bg-white/15" aria-label="Propuesta siguiente">
        →
      </Link>
    </nav>
  );
}
