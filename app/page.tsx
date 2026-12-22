/* eslint-disable @next/next/no-img-element */
// Home · estilo «Agencia» (propuesta 5) en azules y turquesa, con las formas geométricas de la propuesta 2.
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader, Logo, WhatsAppFloat } from "@/components/brand";
import { StickyCta, TrackedA, TrackedLink } from "@/components/client";
import { MapaArgentina } from "@/components/mapa-argentina";
import { AgendaMuestra } from "@/components/agenda";
import { EscenasGaleria } from "@/components/escenas";
import { Helix } from "@/components/propuestas/helix";
import { EQUIPO, FAQ, SITE, waLink } from "@/lib/site";
import { RECURSOS } from "@/lib/recursos";
import { foto } from "@/lib/fotos";
import { HERO, PILARES } from "@/lib/propuestas";
import { ResourceCard } from "@/components/ui";
import { Sello, TwoLines, fit } from "@/components/page-hero";

/** Mosaico del hero: fila de fotos arriba y una columna a cada lado del título (grilla de 12 × 5). */
const MOSAICO: { id: string; area: string; clip?: string }[] = [
  { id: "1573164574511-73c773193279", area: "1 / 1 / 3 / 4", clip: "polygon(18% 0,100% 0,100% 100%,0 100%,0 26%)" },
  { id: "1758691736979-ff263c04b3d1", area: "1 / 4 / 3 / 7" },
  { id: "1557804506-669a67965ba0", area: "1 / 7 / 3 / 10" },
  { id: "1541746972996-4e0b0f43e02a", area: "1 / 10 / 3 / 13", clip: "polygon(0 0,82% 0,100% 26%,100% 100%,0 100%)" },
  { id: "1568992688065-536aad8a12f6", area: "3 / 1 / 6 / 3", clip: "polygon(0 0,100% 0,100% 100%,30% 100%,0 84%)" },
  { id: "1551135049-8a33b5883817", area: "3 / 11 / 6 / 13", clip: "polygon(0 0,100% 0,100% 84%,70% 100%,0 100%)" },
]



/** Testimonios de DEMOSTRACIÓN (ficticios). Reemplazar por textos reales de clientes, con su permiso, antes de publicar. */
const TESTIMONIOS: { texto: string; nombre: string; oficina: string; iniciales: string }[] = [
  { texto: "Antes cada asesor captaba a su manera. Hoy todos llegan al prelisting con el mismo guion y le explican al propietario por qué conviene la exclusiva.", nombre: "Carolina Benítez", oficina: "Benítez Propiedades · Córdoba", iniciales: "CB" },
  { texto: "Lo que más valoro es que no nos dieron teoría: trabajaron con nuestros casos reales. Hoy la oficina funciona aunque yo no esté, y por primera vez me tomé unas vacaciones tranquilo.", nombre: "Martín Aguirre", oficina: "Aguirre Inmobiliaria · Rosario", iniciales: "MA" },
  { texto: "Entró gente nueva al equipo y esta vez se quedó. Tienen un proceso claro, objetivos por semana y alguien que los acompaña desde el primer día.", nombre: "Lucía Ferrero", oficina: "Ferrero & Asociados · Mendoza", iniciales: "LF" },
];

const PASOS = [
  { t: "Diagnóstico", d: "Miramos tu oficina como es hoy: cómo captan, cómo hacen seguimiento y quién hace qué.", e: "El mapa de tu proceso comercial y dónde se pierden operaciones." },
  { t: "Plan a medida", d: "Consultoría, capacitación, mentoring o coaching. Individual, grupal o in-company.", e: "Objetivos que bajan a conductas semanales, con responsable." },
  { t: "Puesta en práctica", d: "Entrenamos con tus casos reales y acompañamos mientras el equipo lo aplica.", e: "Procesos y guiones escritos: prelisting, seguimiento, informe al propietario." },
  { t: "Medición", d: "Revisamos números y conductas. Lo que no cambió, se ajusta.", e: "Seguimiento por agente para saber qué funcionó y qué no." },
];


const A = ({ children }: { children: ReactNode }) => <span className="text-sky">{children}</span>;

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
        {/* ---------------- HERO: título y botones al centro, enmarcados por un mosaico de fotos pegadas ---------------- */}
        <section className="hero-centro bg-paper">
          {/* Compu: mosaico en U que enmarca título y botones */}
          <div className="relative mx-auto hidden h-[calc(100svh-120px)] max-h-[820px] min-h-[540px] max-w-[1440px] grid-cols-12 grid-rows-5 gap-2.5 px-8 py-6 min-[1180px]:grid">
            {MOSAICO.map((m, i) => (
              <img
                key={m.id}
                src={foto(m.id, 700)}
                alt=""
                aria-hidden
                className="hero-foto foto-color h-full min-h-0 w-full object-cover grayscale"
                style={{ gridArea: m.area, clipPath: m.clip, animationDelay: `${80 + i * 70}ms` }}
              />
            ))}
            <div className="z-10 flex flex-col items-center justify-start pt-3 text-center" style={{ gridArea: "3 / 3 / 6 / 11" }}>
              <TwoLines as="h1" lines={["Ordenamos tu inmobiliaria", <span key="b">para que crezca <A>con método.</A></span>]} className="hero-mosaico-titulo hero-entra leading-[1.05] tracking-[-0.035em]" />
              <div className="hero-entra-botones mt-9 flex items-center justify-center gap-3">
              <TrackedLink href="/diagnostico" ubicacion="hero" className="btn btn-primary min-h-[52px] px-6 text-[15px] whitespace-nowrap">
                {HERO.cta} <span className="arrow" aria-hidden>⟶</span>
              </TrackedLink>
              <TrackedLink href="/#agendar" ubicacion="hero_agendar" className="btn min-h-[52px] border-2 border-ink px-6 text-[15px] whitespace-nowrap text-ink transition-colors duration-200 hover:bg-ink hover:text-white">
                Agendar reunión
              </TrackedLink>
              </div>
            </div>
            {/* Sello en la unión de las fotos de la derecha */}
            <span className="hero-foto pointer-events-none z-20 flex items-center justify-center" style={{ gridArea: "2 / 10 / 4 / 12", animationDelay: "700ms" }} aria-hidden>
              <Sello className="h-[84px] w-[84px] shrink-0 ring-[8px] ring-paper" />
            </span>
          </div>

          {/* Celular y tablet: título, botones y una tira de fotos pegadas */}
          <div className="mx-auto flex max-w-3xl flex-col items-center px-5 py-14 text-center min-[1180px]:hidden">
            <TwoLines as="h1" lines={["Ordenamos tu inmobiliaria", <span key="b">para que crezca <A>con método.</A></span>]} className="hero-entra leading-[1.05] tracking-[-0.035em]" style={fit({ chars: 26, max: "4rem" })} />
            <div className="hero-entra-botones mt-9 flex flex-wrap items-center justify-center gap-3">
              <TrackedLink href="/diagnostico" ubicacion="hero" className="btn btn-primary min-h-[54px] px-7 text-[15px]">
                {HERO.cta} <span className="arrow" aria-hidden>⟶</span>
              </TrackedLink>
              <TrackedLink href="/#agendar" ubicacion="hero_agendar" className="btn min-h-[54px] border-2 border-ink px-7 text-[15px] text-ink transition-colors duration-200 hover:bg-ink hover:text-white">
                Agendar reunión
              </TrackedLink>
            </div>
            <div aria-hidden className="hero-entra-botones relative mt-10 grid w-full grid-cols-[1fr_1.3fr_1fr] gap-2">
              {MOSAICO.slice(0, 3).map((m, i) => (
                <img key={m.id} src={foto(m.id, 500)} alt="" className="h-40 w-full object-cover grayscale md:h-56" style={{ clipPath: i === 0 ? "polygon(18% 0,100% 0,100% 100%,0 100%,0 18%)" : i === 2 ? "polygon(0 0,82% 0,100% 18%,100% 100%,0 100%)" : undefined }} />
              ))}
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <Sello className="h-20 w-20 ring-[7px] ring-paper" />
              </span>
            </div>
          </div>
        </section>

        {/* ---------------- ESCENAS: galería de 4 fotos que se abren solas ---------------- */}
        <section className="px-5 py-16 md:px-8 md:py-12">
          <div className="mx-auto max-w-6xl">
            <TwoLines lines={["Así trabaja tu inmobiliaria", <A key="b">cuando tiene método.</A>]} className="text-center" style={fit({ chars: 28, pad: 64, max: "3.2rem" })} />
            <div className="mt-8" data-reveal="" data-efecto="escala">
              <EscenasGaleria />
            </div>
            <p className="font-display mt-6 text-center text-[1.2rem] leading-snug md:text-[1.4rem]">
              Cada inmobiliaria tiene su ADN. <A>Te ayudamos a ordenarlo.</A>
            </p>
          </div>
        </section>

        {/* ---------------- SERVICIOS: tarjetas + hélice ---------------- */}
        <section id="servicios" className="on-ink bg-ink text-white">
          <div className="mx-auto grid max-w-6xl grid-cols-[1fr_56px] gap-x-5 gap-y-12 px-5 py-24 sm:grid-cols-[1fr_150px] sm:gap-x-10 md:px-8 lg:grid-cols-[1fr_190px] lg:gap-x-12">
            <div className="col-span-2 flex flex-col justify-between gap-6 sm:flex-row sm:items-end lg:col-span-1">
              <TwoLines lines={["Entrenamos la parte de la inmobiliaria", <span key="b">que <span className="text-turq">nadie entrena</span></span>]} style={fit({ chars: 38, pad: 300, max: "2.9rem" })} />
              <TrackedLink href="/diagnostico" ubicacion="servicios" className="btn btn-sky self-start whitespace-nowrap sm:self-end">
                Pedí tu diagnóstico
              </TrackedLink>
            </div>
            <div className="grid gap-5 min-[900px]:grid-cols-3">
              {PILARES.map((p, i) => {
                const hl = i === 1;
                return (
                  <div key={p.t} data-reveal="" className={`lift zoom-foto flex flex-col overflow-hidden rounded-[22px] ${hl ? "bg-turq text-ink" : "bg-ink-2"}`}>
                    <div className="p-7">
                      <p className="font-display text-[1.45rem] leading-tight">{p.t}</p>
                      <p className={`mt-3 text-[14px] leading-relaxed ${hl ? "" : "text-mist"}`}>{p.d}</p>
                    </div>
                    <img src={foto(["1557804506-669a67965ba0", "1758518731706-be5d5230e5a5", "1551135049-8a33b5883817"][i], 700)} alt="" className="min-h-[220px] w-full flex-1 object-cover grayscale" />
                  </div>
                );
              })}
            </div>
            {/* Hélice: en compu ocupa toda la altura de la sección (como la referencia); en tablet y celular queda fija al costado mientras bajás por las tarjetas. */}
            <div className="relative lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <div className="sticky top-24 h-[min(620px,80vh)] lg:absolute lg:inset-0 lg:h-auto">
                <Helix className="hidden h-full w-full sm:block" width={190} height={640} a="#2fd3c5" b="#ffffff" rung="#2fd3c5" labelBg="#2fd3c5" labelColor="#0b2540" turns={1.6} rungs={11} />
                <Helix className="h-full w-full sm:hidden" width={56} height={620} a="#2fd3c5" b="#ffffff" rung="#2fd3c5" labels={false} houses={false} turns={2.2} rungs={16} strokeWidth={2.5} />
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- COBERTURA: mapa de Argentina ---------------- */}
        <section id="cobertura" className="hero-glow scroll-mt-4 overflow-x-clip bg-paper px-5 py-14 md:px-8 md:py-7">
          <TwoLines lines={["Estés donde estés,", <A key="b">llegamos a tu inmobiliaria.</A>]} className="text-center" style={fit({ chars: 27, pad: 64, max: "3.2rem" })} />
          <div className="mx-auto mt-6 grid max-w-6xl items-center gap-6 md:mt-4 md:grid-cols-[1fr_auto_1fr] md:gap-10">
            <div data-reveal="" data-efecto="izq" className="lift order-2 flex flex-col items-center rounded-[28px] bg-ink p-8 text-center text-white md:order-none md:max-w-[19rem] md:justify-self-end">
              <p className="font-display text-[2rem] leading-none text-turq">Presencial</p>
              <p className="mt-3 text-[15px] leading-relaxed">En tu oficina, en CABA y Gran Buenos Aires.</p>
            </div>
            <div data-reveal="" data-efecto="escala" className="order-1 md:order-none">
              <MapaArgentina />
            </div>
            <div data-reveal="" data-efecto="der" className="lift order-3 flex flex-col items-center rounded-[28px] bg-white p-8 text-center ring-1 ring-line md:order-none md:max-w-[19rem] md:justify-self-start">
              <p className="font-display text-[2rem] leading-none text-sky-deep">Online</p>
              <p className="mt-3 text-[15px] leading-relaxed">Por videollamada, en las 23 provincias y CABA.</p>
              <TrackedLink href="/diagnostico" ubicacion="cobertura" className="btn btn-primary mt-6 min-h-[48px] px-6 text-[14px]">
                Pedí tu diagnóstico
              </TrackedLink>
            </div>
          </div>
        </section>

        {/* ---------------- MÉTODO ---------------- */}
        <section id="metodo" className="relative scroll-mt-4 px-5 py-24 md:px-8 md:py-28">
          <span aria-hidden className="absolute top-0 right-0 hidden h-56 w-56 rounded-bl-full bg-sky/25 md:block" />
          <div className="relative mx-auto max-w-6xl">
            <TwoLines lines={["Cuatro pasos.", <span key="b"><A>Ninguno empieza</A> sin el anterior.</span>]} className="text-center" style={fit({ chars: 30, pad: 64, max: "3.2rem" })} />
            <ol data-reveal="" data-efecto="nada" className="relative mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4 lg:gap-6 lg:pt-[4.75rem]">
              {/* Línea que une los cuatro números: horizontal en compu, vertical en celular */}
              <span aria-hidden className="metodo-linea absolute top-[calc(1.625rem-1px)] right-[calc((100%-4.5rem)/8)] left-[calc((100%-4.5rem)/8)] hidden h-0.5 rounded-full bg-gradient-to-r from-ink via-sky to-turq lg:block" />
              <span aria-hidden className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-gradient-to-b from-ink via-sky to-turq md:hidden" />
              {PASOS.map((p, i) => (
                <li key={p.t} data-reveal="" className={`lift relative flex flex-col items-center rounded-[22px] p-7 text-center ${i === 3 ? "on-ink bg-ink text-white" : "bg-paper"}`}>
                  <span
                    className={`font-display grid h-[3.25rem] w-[3.25rem] shrink-0 place-items-center rounded-full text-[17px] ring-8 ring-white lg:absolute lg:-top-[4.75rem] lg:left-1/2 lg:-translate-x-1/2 ${i === 3 ? "bg-turq text-ink" : "bg-ink text-white"} ${i === 3 ? "max-lg:ring-ink" : "max-lg:ring-paper"}`}
                  >
                    {i + 1}
                  </span>
                  <span aria-hidden className="absolute -top-6 left-1/2 hidden h-6 w-0.5 -translate-x-1/2 bg-line lg:block" />
                  <p className="font-display mt-5 text-[1.4rem] lg:mt-0">{p.t}</p>
                  <p className={`mb-5 mt-3 text-[14px] leading-relaxed ${i === 3 ? "text-mist" : "text-muted"}`}>{p.d}</p>
                  <p className={`mt-auto w-full border-t pt-4 text-[13px] leading-snug ${i === 3 ? "border-ink-3" : "border-line"}`}>
                    <span className="font-semibold">Te llevás: </span>
                    {p.e}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------- EQUIPO: retratos en arco con formas ---------------- */}
        <section id="equipo" className="scroll-mt-4 bg-paper px-5 py-24 md:px-8 md:py-28">
          <div className="mx-auto max-w-6xl">
            <H2 className="mx-auto max-w-3xl text-center">
              Tres socios, <A>tres miradas</A> sobre la misma oficina
            </H2>
            <div className="mt-16 grid gap-14 md:grid-cols-3 md:gap-8">
              {EQUIPO.map((s, i) => (
                <article key={s.id} data-reveal="" className="zoom-foto">
                  <div className="relative mx-auto aspect-[4/5] w-full max-w-[320px]">
                    {i === 0 && <span aria-hidden className="absolute top-10 -right-3 h-44 w-32 rounded-[40px] bg-sky" />}
                    {i === 1 && <span aria-hidden className="absolute -bottom-3 -left-3 h-36 w-36 rounded-full bg-turq" />}
                    {i === 2 && <span aria-hidden className="absolute top-6 -left-3 h-32 w-32 rounded-tl-[70px] rounded-br-[70px] bg-sky" />}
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
                    <TrackedA ubicacion={`equipo_${s.id}`} href={waLink(`Hola ${s.nombre.split(" ")[0]}, vengo de la web de ADN.`, s.whatsapp)} target="_blank" rel="noopener" className="link-u mt-5 inline-block text-[15px] font-semibold">
                      Escribirle a {s.nombre.split(" ")[0]} ⟶
                    </TrackedA>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- TESTIMONIOS (demo: ver TESTIMONIOS arriba) ---------------- */}
        <section id="testimonios" className="scroll-mt-4 overflow-x-clip bg-paper px-5 py-20 md:px-8 md:py-24">
          <div className="mx-auto max-w-6xl">
            <TwoLines lines={["Lo que cuentan las inmobiliarias", <A key="b">que ya trabajan con ADN.</A>]} className="text-center" style={fit({ chars: 32, pad: 64, max: "3.2rem" })} />
            <div className="mt-12 grid items-stretch gap-5 md:grid-cols-[1fr_1.15fr_1fr]">
              {TESTIMONIOS.map((t, i) => {
                const destacado = i === 1;
                return (
                  <figure
                    key={i}
                    data-reveal=""
                    className={`lift relative flex flex-col rounded-[26px] p-7 md:p-8 ${destacado ? "bg-ink text-white md:-my-4" : "border border-line bg-white text-ink"}`}
                  >
                    <span aria-hidden className={`font-display block text-[4.5rem] leading-[0.7] ${destacado ? "text-turq" : "text-sky"}`}>
                      “
                    </span>
                    <blockquote className={`mt-4 flex-1 text-[16px] leading-relaxed md:text-[17px] ${destacado ? "text-white/90" : "text-muted"}`}>{t.texto}</blockquote>
                    <figcaption className={`mt-7 flex items-center gap-3.5 border-t pt-5 ${destacado ? "border-white/15" : "border-line"}`}>
                      <span aria-hidden className={`font-display grid h-12 w-12 shrink-0 place-items-center rounded-full text-[15px] ${destacado ? "bg-turq text-ink" : "bg-sky/15 text-sky-deep"}`}>
                        {t.iniciales}
                      </span>
                      <span>
                        <span className="block text-[15px] font-semibold">{t.nombre}</span>
                        <span className={`block text-[13px] ${destacado ? "text-mist" : "text-muted"}`}>{t.oficina}</span>
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------- PRIMERA LLAMADA ---------------- */}
        <section id="agendar" className="on-ink relative scroll-mt-4 overflow-hidden bg-ink px-5 py-24 text-white md:px-8 md:py-28">
          <div className="relative mx-auto max-w-5xl">
            <TwoLines lines={["Reunión estratégica para ver", <span key="b" className="text-turq">dónde perdés operaciones.</span>]} className="text-center" style={fit({ chars: 28, pad: 64, max: "3.2rem" })} />
            <p className="mx-auto mt-5 max-w-2xl text-center text-[15px] leading-relaxed text-mist">
              Analizamos con vos cómo captan, cómo hacen seguimiento y quién hace qué. Te vas con un diagnóstico claro y los primeros pasos, trabajemos juntos o no.
            </p>
            <div className="relative mt-14" data-reveal="" data-efecto="escala">
              <span aria-hidden className="absolute -top-8 -left-8 hidden h-40 w-40 rounded-[44px] bg-sky md:block" />
              <span aria-hidden className="absolute -right-8 -bottom-8 hidden h-40 w-40 rounded-full bg-turq md:block" />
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
                  <p className="mt-6 text-[13px] leading-relaxed text-muted">Te llevás un mapa de los puntos donde se pierden operaciones y por dónde empezar, trabajemos juntos o no.</p>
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
        <section className="px-5 py-24 md:px-8 md:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <H2>
                Para usar <A>mañana</A> en tu oficina
              </H2>
              <Link href="/recursos" className="link-u text-[15px] font-semibold">
                Ver todos los recursos ⟶
              </Link>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {[RECURSOS[4], RECURSOS[2], RECURSOS[1]].map((r) => (
                <div key={r.slug} data-reveal="" className="lift rounded-[22px]">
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
