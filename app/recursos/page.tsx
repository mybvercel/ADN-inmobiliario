import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logo, SiteFooter } from "@/components/brand";
import { WhatsAppFloat } from "@/components/flotantes";
import { PageHero, Pill, TwoLines, dosLineas, fit } from "@/components/page-hero";
import { ResourceCard } from "@/components/ui";
import { TEMAS, type Recurso, type Tema } from "@/lib/recursos";
import { FOTOS } from "@/lib/fotos";
import { getRecursos } from "@/lib/contenido";

export const metadata: Metadata = {
  title: "Recursos para inmobiliarias",
  description: "Artículos y descargables sobre captación, equipos, procesos, liderazgo y experiencia del cliente para inmobiliarias.",
  alternates: { canonical: "/recursos" },
};

async function Biblioteca({ searchParams }: { searchParams: PageProps<"/recursos">["searchParams"] }) {
  const { tema } = await searchParams;
  const activo = TEMAS.find((t) => t === tema) as Tema | undefined;
  const todos = await getRecursos();
  const lista = activo ? todos.filter((r) => r.tema === activo) : todos;
  return <Grid activo={activo} lista={lista} />;
}

function Grid({ activo, lista }: { activo?: Tema; lista: Recurso[] }) {
  const chip = (label: string, href: string, on: boolean) => (
    <Link
      key={label}
      href={href}
      scroll={false}
      aria-current={on ? "page" : undefined}
      className={`rounded-full border px-4 py-2.5 text-[14px] font-semibold transition-colors duration-200 ease-[var(--ease-out)] ${on ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:border-ink hover:text-ink"}`}
    >
      {label}
    </Link>
  );
  return (
    <>
      <nav aria-label="Filtrar por tema" className="flex flex-wrap justify-center gap-2">
        {chip("Todos", "/recursos", !activo)}
        {TEMAS.map((t) => chip(t, `/recursos?tema=${encodeURIComponent(t)}`, activo === t))}
      </nav>
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {lista.map((r) => (
          <ResourceCard key={r.slug} r={r} />
        ))}
      </div>
      {lista.length === 0 && <p className="mt-8 text-center text-muted">Todavía no hay recursos de este tema.</p>}
    </>
  );
}

export default async function RecursosPage({ searchParams }: PageProps<"/recursos">) {
  const recursos = await getRecursos();
  const destacado = recursos.find((r) => r.formato === "Descargable" && r.descargable);
  const cifra = destacado?.titulo.match(/(\d+)\s+([\p{L}]+)/u);

  return (
    <>
      <PageHero foto={FOTOS.metodo} chars={18} lines={["Lo que enseñamos,", <span key="b" className="text-sky">para que lo uses.</span>]}>
        <div className="flex flex-wrap gap-2.5">
          {TEMAS.map((t) => (
            <Link key={t} href={`/recursos?tema=${encodeURIComponent(t)}#biblioteca`}>
              <Pill className="transition-colors duration-200 hover:bg-ink hover:text-white">{t}</Pill>
            </Link>
          ))}
        </div>
      </PageHero>

      <main>
        {/* Descargable destacado, formato lead magnet */}
        {destacado && (
        <section className="px-5 py-20 md:py-24">
          <div className="mx-auto grid max-w-5xl items-center gap-14 md:grid-cols-[0.7fr_1.3fr]">
            <div className="relative mx-auto w-48 md:w-56" aria-hidden>
              <span className="absolute -top-8 -left-10 h-32 w-32 rounded-full bg-turq" />
              <span className="absolute -right-10 -bottom-8 h-28 w-28 rounded-[32px] bg-sky" />
              <div className="relative aspect-[3/4] -rotate-3 rounded-[10px] bg-ink p-5 text-white shadow-[18px_24px_40px_-14px_rgb(11_37_64/0.5)]">
                {cifra && (
                  <>
                    <p className="font-display text-[3rem] leading-none text-turq">{cifra[1]}</p>
                    <p className="font-display mt-1 text-[1.3rem] leading-[1.05]">{cifra[2]}</p>
                  </>
                )}
                <p className="mt-3 text-[11px] leading-snug text-mist">{destacado.titulo}</p>
                <span className="absolute bottom-5 left-5 text-[14px]">
                  <Logo sub={false} />
                </span>
              </div>
            </div>
            <div>
              <TwoLines lines={dosLineas(destacado.titulo)} style={fit({ chars: Math.max(...dosLineas(destacado.titulo).map((l) => l.length)), col: 0.65, w: 1024, pad: 80, max: "2.8rem" })} />
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{destacado.bajada}</p>
              <ul className="mt-5 space-y-2.5 text-[14px]">
                {destacado.descargable?.que_incluye.map((q) => (
                  <li key={q} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-turq text-ink">
                      <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden>
                        <path d="m2.5 6.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                      </svg>
                    </span>
                    {q}
                  </li>
                ))}
              </ul>
              <Link href={`/recursos/${destacado.slug}#descargar`} className="btn btn-primary mt-7">
                Descargar gratis <span className="arrow" aria-hidden>⟶</span>
              </Link>
            </div>
          </div>
        </section>
        )}

        <section id="biblioteca" className="scroll-mt-4 bg-paper px-5 py-20 md:px-8 md:py-24">
          <div className="mx-auto max-w-6xl">
          <h2 className="font-display mb-10 text-center text-[2.3rem] md:text-[3rem]">
            Toda la <span className="text-sky">biblioteca</span>.
          </h2>
          <Suspense fallback={<Grid lista={recursos} />}>
            <Biblioteca searchParams={searchParams} />
          </Suspense>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </>
  );
}
