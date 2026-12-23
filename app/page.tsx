/* eslint-disable @next/next/no-img-element */
// Home · estilo «Agencia» (propuesta 5) en azules y turquesa, con las formas geométricas de la propuesta 2.
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader, Logo, WhatsAppFloat } from "@/components/brand";
import { StickyCta, TrackedA, TrackedLink } from "@/components/client";
import { MapaArgentina } from "@/components/mapa-argentina";
import { AgendaMuestra } from "@/components/agenda";
import { EscenasGaleria } from "@/components/escenas";
import { AdnBarras } from "@/components/adn-barras";
import { HeroAdn } from "@/components/hero-adn";
import { Carrusel } from "@/components/carrusel";
import { EQUIPO, ETAPAS, FAQ, SITE, msgSocio, waLink } from "@/lib/site";
import { RECURSOS } from "@/lib/recursos";
import { ResourceCard } from "@/components/ui";
import { TwoLines, fit } from "@/components/page-hero";

/** Testimonios de DEMOSTRACIÓN (ficticios). Reemplazar por textos reales de clientes, con su permiso, antes de publicar. */
const TESTIMONIOS: { texto: string; nombre: string; oficina: string; iniciales: string }[] = [
  { texto: "Antes cada asesor captaba a su manera. Hoy todos llegan al prelisting con el mismo guion y le explican al propietario por qué conviene la exclusiva.", nombre: "Carolina Benítez", oficina: "Benítez Propiedades · Córdoba", iniciales: "CB" },
  { texto: "Lo que más valoro es que no nos dieron teoría: trabajaron con nuestros casos reales. Hoy la oficina funciona aunque yo no esté, y por primera vez me tomé unas vacaciones tranquilo.", nombre: "Martín Aguirre", oficina: "Aguirre Inmobiliaria · Rosario", iniciales: "MA" },
  { texto: "Entró gente nueva al equipo y esta vez se quedó. Tienen un proceso claro, objetivos por semana y alguien que los acompaña desde el primer día.", nombre: "Lucía Ferrero", oficina: "Ferrero & Asociados · Mendoza", iniciales: "LF" },
];

const PASOS = [
  { t: "Diagnóstico", d: "Nos sentamos con vos y con tu equipo a ver cómo trabajan hoy, operación por operación.", e: "Un mapa de dónde se te caen las operaciones." },
  { t: "Plan a medida", d: "Según lo que aparezca: consultoría, capacitación, mentoring o coaching. Para vos solo, en grupo o en tu oficina.", e: "Objetivos por semana, cada uno con su responsable." },
  { t: "Puesta en práctica", d: "Entrenamos con los casos que tenés en curso y acompañamos al equipo mientras lo aplica.", e: "Guiones escritos de prelisting, seguimiento e informe al propietario." },
  { t: "Medición", d: "Revisamos números y conductas con cada agente, y ajustamos lo que no funcionó.", e: "Sabés qué cambió y qué falta, agente por agente." },
];

/** Qué trabajamos, según para quién es. */
const SERVICIOS = [
  { t: "Para el dueño", d: "Coaching 1 a 1 para dejar de ser el cuello de botella: decidir mejor, delegar y que la oficina no se frene cuando no estás." },
  { t: "Para el equipo", d: "Capacitación con sus propios casos: la captación que se cayó, el prelisting que no cerró, la objeción que siempre vuelve." },
  { t: "Para la oficina", d: "Un manual con quién hace qué en cada operación, para que cuando entra alguien nuevo no haya que explicar todo de cero." },
];



function H2({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-display text-[1.85rem] leading-[1.08] md:text-[3rem] ${className}`}>{children}</h2>;
}

export default function Home() {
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
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />

      <main id="contenido" className="overflow-x-clip">
        {/* ---------------- HERO: letras sueltas que se ordenan y forman el ADN con el nombre de la inmobiliaria ---------------- */}
        <HeroAdn
          titulo={<TwoLines as="h1" lines={["Ordenamos el ADN", "de tu inmobiliaria."]} className="hero-entra text-center leading-[0.98] font-extrabold! tracking-[-0.05em]" style={fit({ chars: 15.2, charsM: 15.5, pad: 84, max: "6.2rem" })} />}
          socios={
            <a href="#equipo" className="flex items-center gap-2.5 text-left">
              <span className="flex shrink-0 -space-x-3">
                {EQUIPO.map((s) => (
                  <img key={s.id} src={`/equipo/${s.id}.webp?v=3`} alt="" width={44} height={44} className="h-9 w-9 rounded-full bg-[linear-gradient(to_bottom,#0b2540_40%,#0b67ad_75%,#2fd3c5)] object-cover object-top ring-2 ring-paper grayscale md:h-11 md:w-11" />
                ))}
              </span>
              <span className="text-[13px] leading-snug md:text-[14px]">
                <span className="block font-semibold whitespace-nowrap">Gonzalo, María <br className="sm:hidden" />y Roberto</span>
                <span className="hidden text-muted sm:block">Coaches certificados ICF</span>
              </span>
            </a>
          }
        />

        {/* ---------------- SERVICIOS: el ADN de la inmobiliaria (hélice), qué trabajamos y qué cambia (escenas) ---------------- */}
        <section id="servicios" className="on-ink bg-ink text-white">
          <div className="mx-auto max-w-6xl px-5 pt-20 md:px-8 md:pt-24">
            <TwoLines lines={[<span key="a">Entrenamos la parte<span className="hidden md:inline"> de la inmobiliaria</span></span>, <span key="b">que nadie entrena</span>]} className="text-center" style={fit({ chars: 38, charsM: 18, pad: 64, max: "3rem" })} />
          </div>
          {/* ADN de barras: acostado en compu, parado y centrado en celular y tablet */}
          <div className="adn-banda mt-10 md:mt-12" data-reveal="" data-efecto="escala">
            <AdnBarras palabras={ETAPAS} className="mx-auto block h-[560px] w-[min(320px,86vw)] md:h-[600px] md:w-[400px] lg:h-[250px] lg:w-full lg:max-w-[1500px]" />
          </div>
          <div className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-24">
            {/* Qué trabajamos: tres columnas de texto, sin tarjetas */}
            <div className="mt-10 grid gap-7 md:mt-14 md:grid-cols-3 md:gap-10">
              {SERVICIOS.map((p) => (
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
          <TwoLines lines={["Estés donde estés,", "llegamos a tu inmobiliaria."]} className="mx-auto max-w-6xl md:text-center" style={fit({ chars: 27, charsM: 23, pad: 64, max: "3.2rem" })} />
          <div className="mx-auto mt-7 grid max-w-6xl items-center gap-3 md:mt-4 md:grid-cols-[1fr_auto_1fr] md:gap-10">
            <div className="flex flex-col rounded-[22px] bg-ink p-6 text-white md:items-center md:rounded-[28px] md:p-8 md:text-center md:max-w-[19rem] md:justify-self-end">
              <p className="font-display text-[1.6rem] leading-none text-turq md:text-[2rem]">Presencial</p>
              <p className="mt-2 text-[15px] leading-relaxed md:mt-3">En tu oficina, en CABA y Gran Buenos Aires.</p>
            </div>
            <div data-reveal="" data-efecto="escala" className="hidden md:block">
              <MapaArgentina />
            </div>
            <div className="flex flex-col items-start rounded-[22px] bg-white p-6 ring-1 ring-line md:items-center md:rounded-[28px] md:p-8 md:text-center md:max-w-[19rem] md:justify-self-start">
              <p className="font-display text-[1.6rem] leading-none text-sky-deep md:text-[2rem]">Online</p>
              <p className="mt-2 text-[15px] leading-relaxed md:mt-3">Por videollamada, en las 23 provincias y CABA.</p>
              <TrackedLink href="/diagnostico" ubicacion="cobertura" className="btn btn-primary mt-5 min-h-[48px] px-6 text-[14px] md:mt-6">
                Pedí tu diagnóstico
              </TrackedLink>
            </div>
          </div>
        </section>

        {/* ---------------- MÉTODO ---------------- */}
        <section id="metodo" className="relative scroll-mt-4 px-5 py-16 md:px-8 md:py-28">
          <div className="relative mx-auto max-w-6xl">
            <H2 className="md:text-center">Cómo trabajamos con tu oficina</H2>
            <ol data-reveal="" data-efecto="nada" className="relative mt-10 grid gap-7 md:mt-14 md:grid-cols-2 md:gap-5 lg:grid-cols-4 lg:gap-6 lg:pt-[4.75rem]">
              {/* Línea que une los cuatro números: horizontal en compu, vertical en celular */}
              <span aria-hidden className="metodo-linea absolute top-[calc(1.625rem-1px)] right-[calc((100%-4.5rem)/8)] left-[calc((100%-4.5rem)/8)] hidden h-0.5 rounded-full bg-gradient-to-r from-ink via-sky to-turq lg:block" />
              <span aria-hidden className="absolute top-6 bottom-10 left-[1.625rem] w-0.5 -translate-x-1/2 bg-gradient-to-b from-ink via-sky to-turq md:hidden" />
              {PASOS.map((p, i) => (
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
                </article>
              ))}
            </Carrusel>
          </div>
        </section>

        {/* ---------------- TESTIMONIOS (demo: ver TESTIMONIOS arriba) ---------------- */}
        <section id="testimonios" className="scroll-mt-4 overflow-x-clip bg-paper px-5 pt-4 pb-16 md:px-8 md:py-24">
          <div className="mx-auto max-w-6xl">
            <TwoLines lines={["Lo que dicen las oficinas", "que ya trabajan con ADN."]} className="md:text-center" style={fit({ chars: 32, charsM: 23, pad: 64, max: "3.2rem" })} />
            <Carrusel etiqueta="Testimonios" intervalo={7000} className="mt-12">
              {TESTIMONIOS.map((t, i) => (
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
            <TwoLines lines={[<span key="a">Reunión <span className="hidden md:inline">estratégica </span>para ver</span>, "dónde perdés operaciones."]} className="md:text-center" style={fit({ chars: 28, charsM: 23, pad: 64, max: "3.2rem" })} />
            <p className="font-display mt-6 text-[1.2rem] md:text-center leading-snug md:text-[1.45rem]">
              Cada inmobiliaria tiene su ADN. En esta reunión analizamos el tuyo.
            </p>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-mist md:mx-auto md:text-center">
              La hace Gonzalo, por videollamada o en tu oficina si estás en CABA. Trabajemos juntos o no, te vas con los primeros pasos.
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
        <section className="px-5 py-16 md:px-8 md:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <H2>Para usar mañana en tu oficina</H2>
              <Link href="/recursos" className="link-u text-[15px] font-semibold">
                Ver todos los recursos ⟶
              </Link>
            </div>
            <div className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:mt-12 md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-[1.35fr_1fr_1fr] md:overflow-visible md:px-0 md:pb-0">
              {[RECURSOS[4], RECURSOS[2], RECURSOS[1]].map((r) => (
                <div key={r.slug} className="w-[84%] shrink-0 snap-center rounded-[22px] md:w-auto">
                  <ResourceCard r={r} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <StickyCta />
      <WhatsAppFloat />
    </>
  );
}
