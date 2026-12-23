import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/brand";
import { WhatsAppFloat } from "@/components/flotantes";
import { PageHero, Pill, dosLineas } from "@/components/page-hero";
import { Logo } from "@/components/logo";
import { TrackedLink } from "@/components/client";
import { ResourceGate } from "@/components/forms";
import { Dato, ResourceCard } from "@/components/ui";
import { RECURSOS } from "@/lib/recursos";
import { getRecursoPublicado, getRecursos } from "@/lib/contenido";

// Cada recurso se prerenderiza en build; la navegación puede esperar al documento completo.
export const instant = false;

export function generateStaticParams() {
  return RECURSOS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/recursos/[slug]">): Promise<Metadata> {
  const r = await getRecursoPublicado((await params).slug);
  if (!r) return {};
  return { title: r.titulo, description: r.bajada, alternates: { canonical: `/recursos/${r.slug}` } };
}

export default async function RecursoPage({ params }: PageProps<"/recursos/[slug]">) {
  const r = await getRecursoPublicado((await params).slug);
  if (!r) notFound();
  const lineas = dosLineas(r.titulo);
  // «12 preguntas para…» muestra el número en la tapa; sin número, el logo.
  const cifra = r.titulo.match(/(\d+)\s+([\p{L}]+)/u);
  const otros = (await getRecursos()).filter((x) => x.slug !== r.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: r.titulo,
    name: r.titulo,
    description: r.bajada,
    author: { "@type": "Person", name: r.autor },
    publisher: { "@type": "Organization", name: "ADN Inmobiliario" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero lines={lineas} chars={Math.max(...lineas.map((l) => l.length))}>
        <div className="flex flex-wrap gap-2.5">
          <Pill>{r.tema}</Pill>
          <Pill>{r.formato === "Descargable" ? "Descargable gratis" : `${r.minutos} min de lectura`}</Pill>
          <Pill>Por {r.autor}</Pill>
        </div>
      </PageHero>

      <main className="mx-auto max-w-6xl px-5 pt-10 pb-24 md:px-8 md:pt-14">
        <Link href="/recursos" className="link-u text-[15px] font-semibold text-muted">⟵ Todos los recursos</Link>

        <div className="mt-10 grid gap-14 md:grid-cols-[1fr_360px]">
          <article>
            <p className="font-display max-w-2xl text-[1.45rem] leading-snug md:text-[1.6rem]">{r.bajada}</p>
            <div className={`mt-8 max-w-2xl space-y-5 text-[16px] leading-[1.75] text-ink/90`}>
              {r.cuerpo.map((b, i) => (
                <div key={i}>
                  {b.h && <h2 className="font-display mt-6 mb-3 text-[1.5rem]">{b.h}</h2>}
                  {b.p && <p>{b.p}</p>}
                  {b.lista && (
                    <ul className="space-y-3">
                      {b.lista.map((li) => (
                        <li key={li} className="flex gap-3">
                          <span aria-hidden className="mt-[0.6em] h-2 w-2 shrink-0 rounded-full bg-turq" />
                          {li}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            {!r.propio && <p className="mt-10 text-[13px] text-muted">Borrador redactado para el prototipo. <Dato>revisión y firma del autor</Dato></p>}
          </article>

          <aside className="md:sticky md:top-28 md:self-start">
            {r.descargable ? (
              <div id="descargar" className="scroll-mt-6 overflow-hidden rounded-[24px] bg-paper">
                <div className="flex items-center gap-5 bg-ink p-6 text-white">
                  <div aria-hidden className="relative aspect-[3/4] w-20 shrink-0 -rotate-3 rounded-[6px] border border-ink-3 bg-ink-2 p-2.5 shadow-[8px_10px_20px_-8px_rgb(0_0_0/0.6)]">
                    {cifra ? (
                      <>
                        <p className="font-display text-[1.6rem] leading-none text-turq">{cifra[1]}</p>
                        <p className="font-display text-[0.7rem] leading-tight break-words">{cifra[2]}</p>
                      </>
                    ) : <span className="text-[14px]"><Logo sub={false} /></span>}
                  </div>
                  <div>
                    <p className="font-display text-[1.2rem] leading-[1.15]">{r.descargable.nombre}</p>
                    <p className="mt-1 text-[13px] text-turq">{r.enlace ? "Gratis, dejando tu mail" : "Gratis, te llega por mail"}</p>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-[13px] font-semibold">Esto vas a encontrar adentro:</p>
                  <ul className="mt-3 mb-6 space-y-2.5 text-[14px]">
                    {r.descargable.que_incluye.map((q) => (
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
                  <ResourceGate slug={r.slug} nombre={r.descargable.nombre} enlace={r.enlace} />
                </div>
              </div>
            ) : (
              <div className="on-ink relative overflow-hidden rounded-[24px] bg-ink p-7 text-white">
                <span aria-hidden className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-turq/90" />
                <span aria-hidden className="absolute -bottom-12 -left-8 h-28 w-28 rounded-[32px] bg-sky/60" />
                <div className="relative">
                <p className="font-display text-[1.6rem]">
                  ¿Esto pasa en <span className="text-turq">tu oficina</span>?
                </p>
                <p className="mt-3 text-[14px] leading-relaxed text-mist">
                  En una llamada vemos dónde se traba tu proceso y qué conviene ordenar primero.
                </p>
                <TrackedLink href="/diagnostico" ubicacion={`recurso_${r.slug}`} className="btn btn-primary mt-6 w-full">
                  Quiero mi diagnóstico <span className="arrow" aria-hidden>⟶</span>
                </TrackedLink>
                </div>
              </div>
            )}
          </aside>
        </div>

        <section className="mt-24 border-t border-line pt-14">
          <h2 className="font-display text-[2.3rem] md:text-[3rem]">Seguí <span className="text-sky">leyendo</span>.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {otros.map((o) => (
              <ResourceCard key={o.slug} r={o} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </>
  );
}
