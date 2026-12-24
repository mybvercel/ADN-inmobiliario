/* eslint-disable @next/next/no-img-element */
// Home · estilo «Agencia» (propuesta 5) en azules y turquesa, con las formas geométricas de la propuesta 2.
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader, Logo } from "@/components/brand";
import { WhatsAppFloat } from "@/components/flotantes";
import { StickyCta, TrackedA, TrackedLink } from "@/components/client";
import { MapaArgentina } from "@/components/mapa-argentina";
import { AgendaMuestra } from "@/components/agenda";
import { EscenasGaleria } from "@/components/escenas";
import { AdnBarras } from "@/components/adn-barras";
import { HeroAdn } from "@/components/hero-adn";
import { Carrusel } from "@/components/carrusel";
import { EQUIPO, ETAPAS, SITE, msgSocio, waLink } from "@/lib/site";
import { getDestacados, getFaq, getTextos } from "@/lib/contenido";
import { ResourceCard } from "@/components/ui";
import { TwoLines, fit } from "@/components/page-hero";

/** Ajusta la medida del título cuando el texto cambia de largo (n: letras del texto original), con margen por las letras anchas. */
function medida(chars: number, n: number, ...renglones: string[]) {
  const letras = Math.max(...renglones.map((r) => r.length));
  return +((chars * letras * (letras > n ? 1.08 : 1)) / n).toFixed(1);
}

/** Texto distinto en celular y en compu. */
function Doble({ celu, compu }: { celu: string; compu: string }) {
  return (
    <>
      <span className="md:hidden">{celu}</span>
      <span className="hidden md:inline">{compu}</span>
    </>
  );
}

function H2({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-display text-[1.85rem] leading-[1.08] md:text-[3rem] ${className}`}>{children}</h2>;
}

export default async function Home() {
  const [t, faq, destacados] = await Promise.all([getTextos(), getFaq(), getDestacados()]);
  const servicios = [0, 1, 2].map((i) => ({ t: t[`servicios.${i}.t`], d: t[`servicios.${i}.d`] }));
  const pasos = [0, 1, 2, 3].map((i) => ({ t: t[`pasos.${i}.t`], d: t[`pasos.${i}.d`], e: t[`pasos.${i}.e`] }));
  const testimonios = [0, 1, 2].map((i) => ({
    texto: t[`testimonios.${i}.x`],
    nombre: t[`testimonios.${i}.n`],
    oficina: t[`testimonios.${i}.o`],
    iniciales: t[`testimonios.${i}.n`].split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase(),
  }));
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      name: "ADN Inmobiliario",
      description: "Consultoría, capacitación, mentoring y coaching para inmobiliarias.",
      url: SITE.url,
      areaServed: { "@type": "Country", name: "Argentina" },
      address: { "@type": "PostalAddress", addressLocality: "Buenos Aires", addressCountry: "AR" },
      sameAs: [SITE.instagram],
      founder: EQUIPO.map((s) => ({ "@type": "Person", name: s.nombre })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />

      <main id="contenido" className="overflow-x-clip">
        {/* ---------------- HERO: letras sueltas que se ordenan y forman el ADN con el nombre de la inmobiliaria ---------------- */}
        <HeroAdn
          titulo={<TwoLines as="h1" lines={[t["hero.l1"], t["hero.l2"]]} className="hero-entra text-center leading-[0.98] font-extrabold! tracking-[-0.05em]" style={fit({ chars: medida(15.2, 19, t["hero.l1"], t["hero.l2"]), charsM: medida(15.5, 19, t["hero.l1"], t["hero.l2"]), pad: 84, max: "6.2rem" })} />}
          botones={[t["hero.b1"], t["hero.b2"]]}
          socios={
            <a href="#equipo" className="flex items-center gap-2.5 text-left">
              <span className="flex shrink-0 -space-x-3">
                {EQUIPO.map((s) => (
                  <img key={s.id} src={`/equipo/${s.id}.webp?v=3`} alt="" width={44} height={44} className="h-9 w-9 rounded-full bg-[linear-gradient(to_bottom,#0b2540_40%,#0b67ad_75%,#2fd3c5)] object-cover object-top ring-2 ring-paper grayscale md:h-11 md:w-11" />
                ))}
              </span>
              <span className="text-[13px] leading-snug md:text-[14px]">
                <span className="block font-semibold whitespace-nowrap">Gonzalo, María <br className="sm:hidden" />y Roberto</span>
                <span className="hidden text-ink sm:block">Coaches certificados ICF</span>
              </span>
            </a>
          }
        />

        {/* ---------------- SERVICIOS: el ADN de la inmobiliaria (hélice), qué trabajamos y qué cambia (escenas) ---------------- */}
        <section id="servicios" className="on-ink bg-ink text-white">
          <div className="mx-auto max-w-6xl px-5 pt-20 md:px-8 md:pt-24">
            <TwoLines lines={[<Doble key="a" celu={t["servicios.l1m"]} compu={t["servicios.l1"]} />, t["servicios.l2"]]} className="text-center" style={fit({ chars: medida(38, 38, t["servicios.l1"], t["servicios.l2"]), charsM: medida(18, 19, t["servicios.l1m"], t["servicios.l2"]), pad: 64, max: "3rem" })} />
          </div>
          {/* ADN de barras: acostado en compu, parado y centrado en celular y tablet */}
          <div className="adn-banda mt-10 md:mt-12" data-reveal="" data-efecto="escala">
            <AdnBarras palabras={ETAPAS} className="mx-auto block h-[560px] w-[min(320px,86vw)] md:h-[600px] md:w-[400px] lg:h-[250px] lg:w-full lg:max-w-[1500px]" />
          </div>
          <div className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-24">
            {/* Qué trabajamos: tres columnas de texto, sin tarjetas */}
            <div className="mt-10 grid gap-7 md:mt-14 md:grid-cols-3 md:gap-10">
              {servicios.map((p) => (
                <div key={p.t} data-reveal="" className="border-t border-ink-3 pt-5">
                  <p className="font-display text-[1.3rem] leading-tight md:text-[1.45rem]">{p.t}</p>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-mist">{p.d}</p>
                </div>
              ))}
            </div>
            {/* Qué cambia en la oficina: la galería de escenas */}
            <div className="mt-14 md:mt-16" data-reveal="" data-efecto="escala">
              <EscenasGaleria />
            </div>
            <div className="mt-12 flex justify-center">
              <TrackedLink href="/diagnostico" ubicacion="servicios" className="btn btn-sky min-h-[54px] px-8 text-[15px]">
                Pedí tu diagnóstico <span className="arrow" aria-hidden>⟶</span>
              </TrackedLink>
            </div>
          </div>
        </section>

        {/* ---------------- COBERTURA: mapa de Argentina ---------------- */}
        <section id="cobertura" className="scroll-mt-4 overflow-x-clip bg-paper px-5 py-16 md:px-8 md:py-7">
          <TwoLines lines={[t["cobertura.l1"], t["cobertura.l2"]]} className="mx-auto max-w-6xl md:text-center" style={fit({ chars: medida(27, 27, t["cobertura.l1"], t["cobertura.l2"]), charsM: medida(23, 27, t["cobertura.l1"], t["cobertura.l2"]), pad: 64, max: "3.2rem" })} />
          <div className="mx-auto mt-7 grid max-w-6xl items-center gap-3 md:mt-4 md:grid-cols-[1fr_auto_1fr] md:gap-10">
            <div className="flex flex-col rounded-[22px] bg-ink p-6 text-white md:items-center md:rounded-[28px] md:p-8 md:text-center md:max-w-[19rem] md:justify-self-end">
              <p className="font-display text-[1.6rem] leading-none text-turq md:text-[2rem]">Presencial</p>
              <p className="mt-2 text-[15px] leading-relaxed md:mt-3">{t["cobertura.presencial"]}</p>
            </div>
            <div data-reveal="" data-efecto="escala" className="hidden md:block">
              <MapaArgentina />
            </div>
            <div className="flex flex-col items-start rounded-[22px] bg-white p-6 ring-1 ring-line md:items-center md:rounded-[28px] md:p-8 md:text-center md:max-w-[19rem] md:justify-self-start">
              <p className="font-display text-[1.6rem] leading-none text-sky-deep md:text-[2rem]">Online</p>
              <p className="mt-2 text-[15px] leading-relaxed md:mt-3">{t["cobertura.online"]}</p>
              <TrackedLink href="/diagnostico" ubicacion="cobertura" className="btn btn-primary mt-5 min-h-[48px] px-6 text-[14px] md:mt-6">
                Pedí tu diagnóstico
              </TrackedLink>
            </div>
          </div>
        </section>

        {/* ---------------- MÉTODO ---------------- */}
        <section id="metodo" className="relative scroll-mt-4 px-5 py-16 md:px-8 md:py-28">
          <div className="relative mx-auto max-w-6xl">
            <H2 className="md:text-center">{t["metodo.t"]}</H2>
            <ol data-reveal="" data-efecto="nada" className="relative mt-10 grid gap-7 md:mt-14 md:grid-cols-2 md:gap-5 lg:grid-cols-4 lg:gap-6 lg:pt-[4.75rem]">
              {/* Línea que une los cuatro números: horizontal en compu, vertical en celular */}
              <span aria-hidden className="metodo-linea absolute top-[calc(1.625rem-1px)] right-[calc((100%-4.5rem)/8)] left-[calc((100%-4.5rem)/8)] hidden h-0.5 rounded-full bg-gradient-to-r from-ink via-sky to-turq lg:block" />
              <span aria-hidden className="absolute top-6 bottom-10 left-[1.625rem] w-0.5 -translate-x-1/2 bg-gradient-to-b from-ink via-sky to-turq md:hidden" />
              {pasos.map((p, i) => (
                <li key={p.t} data-reveal="" className={`relative flex gap-4 md:flex-col md:items-center md:gap-0 md:rounded-[22px] md:p-7 md:text-center ${i === 3 ? "md:bg-ink md:text-white" : "md:bg-paper"}`}>
                  <span
                    className={`font-display relative grid h-[3.25rem] w-[3.25rem] shrink-0 place-items-center rounded-full text-[17px] ring-8 ring-white lg:absolute lg:-top-[4.75rem] lg:left-1/2 lg:-translate-x-1/2 ${i === 3 ? "bg-turq text-ink md:max-lg:ring-ink" : "bg-ink text-white md:max-lg:ring-paper"}`}
                  >
                    {i + 1}
                  </span>
                  <span aria-hidden className="absolute -top-6 left-1/2 hidden h-6 w-0.5 -translate-x-1/2 bg-line lg:block" />
                  <div className="flex flex-1 flex-col md:w-full">
                    <p className="font-display pt-2.5 text-[1.3rem] leading-tight md:mt-5 md:pt-0 md:text-[1.4rem] lg:mt-0">{p.t}</p>
                    <p className={`mt-2 text-[15px] leading-relaxed md:mt-3 md:mb-5 md:text-[14px] ${i === 3 ? "text-muted md:text-mist" : "text-muted"}`}>{p.d}</p>
                    <p className={`mt-2 text-[14px] leading-snug font-semibold text-sky-deep md:mt-auto md:w-full md:border-t md:pt-4 md:text-[13px] ${i === 3 ? "md:border-ink-3 md:text-turq" : "md:border-line"}`}>{p.e}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------- EQUIPO: retratos en arco con formas ---------------- */}
        <section id="equipo" className="scroll-mt-4 bg-paper px-5 py-16 md:px-8 md:py-28">
          <div className="mx-auto max-w-6xl">
            <H2 className="max-w-3xl md:mx-auto md:text-center">
              Tres socios, tres miradas<span className="hidden md:inline"> sobre la misma oficina</span>
            </H2>
            <Carrusel etiqueta="Socios de ADN" intervalo={5500} className="mt-14 md:mt-16">
              {EQUIPO.map((s) => (
                <article key={s.id} className="zoom-foto">
                  <div className="relative mx-auto aspect-[4/5] w-full max-w-[320px]">
                    {/* Foto en gris sobre degradé azul → turquesa. El azul noche arriba disimula el borde del recorte en el pelo. */}
                    <div className="absolute inset-0 overflow-hidden rounded-t-[160px] rounded-b-[22px] bg-[linear-gradient(to_bottom,#0b2540_38%,#0b67ad_68%,#2fd3c5_100%)]">
                      <img src={`/equipo/${s.id}.webp?v=3`} alt={s.nombre} width={864} height={1080} className="h-full w-full object-cover object-bottom grayscale contrast-[1.05]" />
                      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-turq/85 via-sky/30 to-transparent mix-blend-multiply" />
                    </div>
                  </div>
                  {/* En celular los socios de los costados muestran solo la foto: sus textos se pegaban con el del centro. */}
                  <div className="transition-opacity duration-200 group-data-[activo=true]/c:delay-200 group-data-[activo=true]/c:duration-500 max-md:group-data-[activo=false]/c:opacity-0">
                    <h3 className="font-display mt-7 text-[1.6rem]">{s.nombre}</h3>
                    <p className="mt-1 text-[15px] font-semibold text-sky-deep">{s.rol}</p>
                    <p className="mt-4 text-[14px] leading-relaxed">{s.postura}</p>
                    <ul className="mt-4 space-y-1.5 text-[13px] text-muted">
                      {s.credenciales.map((c) => (
                        <li key={c} className="flex gap-2">
                          <span aria-hidden className="mt-[0.5em] h-1.5 w-1.5 shrink-0 rounded-full bg-turq" />
                          {c}
                        </li>
                      ))}
                    </ul>
                    {s.whatsapp && (
                      <TrackedA ubicacion={`equipo_${s.id}`} href={waLink(msgSocio(s.nombre), s.whatsapp)} target="_blank" rel="noopener" className="link-u mt-5 inline-block text-[15px] font-semibold">
                        Escribirle a {s.nombre.split(" ")[0]} ⟶
                      </TrackedA>
                    )}
                  </div>
                </article>
              ))}
            </Carrusel>
          </div>
        </section>

        {/* ---------------- TESTIMONIOS (demo: ver TESTIMONIOS arriba) ---------------- */}
        <section id="testimonios" className="scroll-mt-4 overflow-x-clip bg-paper px-5 pt-4 pb-16 md:px-8 md:py-24">
          <div className="mx-auto max-w-6xl">
            <TwoLines lines={[t["testimonios.l1"], t["testimonios.l2"]]} className="md:text-center" style={fit({ chars: medida(32, 25, t["testimonios.l1"], t["testimonios.l2"]), charsM: medida(23, 25, t["testimonios.l1"], t["testimonios.l2"]), pad: 64, max: "3.2rem" })} />
            <Carrusel etiqueta="Testimonios" intervalo={7000} className="mt-12">
              {testimonios.map((t, i) => (
                <figure
                  key={i}
                  className="relative flex h-full flex-col rounded-[26px] border border-line bg-white p-7 text-ink transition-colors duration-700 group-data-[activo=true]/c:border-ink group-data-[activo=true]/c:bg-ink group-data-[activo=true]/c:text-white md:p-8"
                >
                  <blockquote className="flex-1 text-[16px] leading-relaxed text-muted group-data-[activo=true]/c:text-white/90 md:text-[17px]">{t.texto}</blockquote>
                  <figcaption className="mt-7 flex items-center gap-3.5 border-t border-line pt-5 group-data-[activo=true]/c:border-white/15">
                    <span aria-hidden className="font-display grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sky/15 text-[15px] text-sky-deep group-data-[activo=true]/c:bg-turq group-data-[activo=true]/c:text-ink">
                      {t.iniciales}
                    </span>
                    <span>
                      <span className="block text-[15px] font-semibold">{t.nombre}</span>
                      <span className="block text-[13px] text-muted group-data-[activo=true]/c:text-mist">{t.oficina}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </Carrusel>
          </div>
        </section>

        {/* ---------------- PRIMERA LLAMADA ---------------- */}
        <section id="agendar" className="on-ink relative scroll-mt-4 overflow-hidden bg-ink px-5 py-16 text-white md:px-8 md:py-28">
          <div className="relative mx-auto max-w-5xl">
            <TwoLines lines={[<Doble key="a" celu={t["agendar.l1m"]} compu={t["agendar.l1"]} />, t["agendar.l2"]]} className="md:text-center" style={fit({ chars: medida(28, 28, t["agendar.l1"], t["agendar.l2"]), charsM: medida(23, 25, t["agendar.l1m"], t["agendar.l2"]), pad: 64, max: "3.2rem" })} />
            <p className="font-display mt-6 text-[1.2rem] md:text-center leading-snug md:text-[1.45rem]">
              {t["agendar.p1"]}
            </p>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-mist md:mx-auto md:text-center">
              {t["agendar.p2"]}
            </p>
            <div className="relative mt-10 md:mt-14" data-reveal="" data-efecto="escala">
              <div className="relative grid overflow-hidden rounded-[26px] bg-white text-ink md:grid-cols-[0.85fr_1.15fr]">
                <div className="border-b border-line p-7 md:border-r md:border-b-0 md:p-9">
                  <span className="text-[24px] text-navy">
                    <Logo sub={false} />
                  </span>
                  <p className="font-display mt-8 text-[1.5rem]">Reunión estratégica</p>
                  <p className="mt-1 text-[14px] text-muted">con Gonzalo López</p>
                  <ul className="mt-5 space-y-2.5 text-[14px] text-muted">
                    <li>Videollamada o presencial en CABA</li>
                  </ul>
                  <p className="mt-6 text-[13px] leading-relaxed text-muted">Te llevás un mapa de dónde se pierden operaciones y por dónde empezar.</p>
                </div>
                <div className="p-7 md:p-9">
                  <AgendaMuestra />
                </div>
              </div>
            </div>
            <p className="mt-12 text-center text-[14px] text-mist">
              ¿Preferís escribir?{" "}
              <TrackedA ubicacion="agenda" href={waLink()} target="_blank" rel="noopener" className="link-u font-semibold text-white">
                Escribinos por WhatsApp
              </TrackedA>
            </p>
          </div>
        </section>

        {/* ---------------- RECURSOS ---------------- */}
        {destacados.length > 0 && (
          <section className="px-5 py-16 md:px-8 md:py-28">
            <div className="mx-auto max-w-6xl">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <H2>Para usar mañana en tu oficina</H2>
                <Link href="/recursos" className="link-u text-[15px] font-semibold">
                  Ver todos los recursos ⟶
                </Link>
              </div>
              <div className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:mt-12 md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-[1.35fr_1fr_1fr] md:overflow-visible md:px-0 md:pb-0">
                {destacados.map((r) => (
                  <div key={r.slug} className="w-[84%] shrink-0 snap-center rounded-[22px] md:w-auto">
                    <ResourceCard r={r} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
      <StickyCta />
      <WhatsAppFloat />
    </>
  );
}
