import type { Metadata } from "next";
import Link from "next/link";
import { PROPUESTAS } from "@/lib/propuestas";

export const metadata: Metadata = { title: "Propuestas de diseño", robots: { index: false } };

export default function PropuestasIndex() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="text-[2.4rem] font-bold tracking-[-0.02em]">Propuestas de diseño para ADN</h1>
      <p className="mt-3 max-w-2xl text-[16px] text-muted">
        Seis direcciones, cada una calcada de una referencia. Mismo contenido, misma hélice de ADN con las etapas del trabajo inmobiliario. Las fotos son de muestra: se reemplazan por fotos de ADN.
      </p>
      <ol className="mt-10 grid gap-4 sm:grid-cols-2">
        {PROPUESTAS.map((p) => (
          <li key={p.n}>
            <Link href={`/propuestas/${p.n}`} className="block border border-line bg-white p-6 transition-colors hover:border-ink">
              <p className="text-[14px] text-muted">Propuesta {p.n}</p>
              <p className="mt-1 text-[1.5rem] font-bold">{p.nombre}</p>
              <p className="mt-2 text-[15px] text-muted">{p.nota}</p>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
