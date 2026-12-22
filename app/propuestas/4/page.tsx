/* eslint-disable @next/next/no-img-element */
// Propuesta 4 · calco de la referencia «Portfolio» (Jenny): nav negra en píldora, retrato sobre semicírculo naranja,
// tarjetas de servicios en bloque oscuro, línea de tiempo, cinta inclinada, testimonios oscuros.
import type { Metadata } from "next";
import Link from "next/link";
import { Urbanist } from "next/font/google";
import { Logo } from "@/components/brand";
import { Dato } from "@/components/ui";
import { Helix } from "@/components/propuestas/helix";
import { PropuestaNav } from "@/components/propuestas/nav";
import { foto } from "@/lib/fotos";
import { CINTA, HERO, RETRATOS, retrato } from "@/lib/propuestas";

const font = Urbanist({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
export const metadata: Metadata = { title: "Propuesta 4 · Portfolio", robots: { index: false } };

const OR = "#ff5a1f";
const DARK = "#1f1f1f";

const Arrow = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
    <path d="M4 12 12 4M5.5 4H12v6.5" />
  </svg>
);

const SERVICIOS = [
  { t: "Consultoría", foto: "1551135049-8a33b5883817" },
  { t: "Capacitación", foto: "1557804506-669a67965ba0" },
  { t: "Coaching 1 a 1", foto: "1573167507387-6b4b98cb7c13" },
];

const EXPERIENCIA = [
  { quien: "Gonzalo López", donde: "Hotelería internacional", rol: "Property Trainer", d: "Formaba equipos de servicio en hoteles de primer nivel. Hoy lleva ese estándar a las inmobiliarias." },
  { quien: "María Iovine", donde: "Equipos comerciales", rol: "Coach y consultora", d: "Más de diez años acompañando empresas: venta consultiva, Comunicación No Violenta y neuromarketing." },
  { quien: "Roberto C. Corvalán", donde: "Consultoría de empresas", rol: "Coach ejecutivo", d: "Conferencista y creador de Rumbo, una app para diagnosticar habilidades y bajar objetivos a planes." },
];

export default function Propuesta4() {
  return (
    <div className={`overflow-x-clip ${font.className} bg-[#f4f4f4] text-[#171717]`}>
      <div className="mx-auto max-w-6xl px-4 pt-5">
        <header className="flex items-center justify-between rounded-full px-6 py-3 text-[13px] text-white" style={{ background: DARK }}>
          <nav className="hidden gap-6 md:flex">
            <span className="font-semibold" style={{ color: OR }}>
              Inicio
            </span>
            <span>Nosotros</span>
            <span>Servicios</span>
          </nav>
          <span className="text-[18px]">
            <Logo sub={false} />
          </span>
          <nav className="hidden gap-6 md:flex">
            <span>Método</span>
            <span>Recursos</span>
            <span>Contacto</span>
          </nav>
        </header>
      </div>

      {/* Hero */}
      <section className="relative mx-auto max-w-6xl overflow-hidden px-4 pt-12">
        <div className="text-center">
          <span className="inline-block rounded-full border border-[#171717] px-4 py-1 text-[14px] font-medium">¡Hola!</span>
          <h1 className="mt-3 text-[2.6rem] leading-[1.05] font-bold tracking-[-0.02em] md:text-[4.2rem]">
            Somos <span style={{ color: OR }}>ADN,</span>
            <br />
            coaching inmobiliario
          </h1>
        </div>
        <div className="relative mx-auto mt-6 grid max-w-5xl items-end md:grid-cols-[1fr_1.4fr_1fr]">
          <div className="hidden pb-24 md:block">
            <span className="text-[2.5rem] leading-none font-bold">“</span>
            <p className="max-w-[14rem] text-[14px] leading-relaxed text-[#555]">{HERO.bajada}</p>
            <p className="mt-6 text-[2rem] font-bold">3</p>
            <p className="text-[14px] text-[#555]">socios coaches ICF</p>
          </div>
          <div className="relative mx-auto h-[420px] w-full max-w-[460px]">
            <span className="absolute bottom-0 left-1/2 h-[230px] w-[460px] -translate-x-1/2 rounded-t-full" style={{ background: OR }} />
            <Helix className="absolute bottom-0 left-1/2 h-[230px] -translate-x-1/2 opacity-50" width={120} height={230} a="#ffffff" b="#ffd2bf" rung="#ffffff" labels={false} turns={1.2} rungs={8} />
            <img src={retrato(RETRATOS.extra1, 800)} alt="" className="absolute bottom-0 left-1/2 h-[400px] w-[300px] -translate-x-1/2 object-cover [mask-image:linear-gradient(to_bottom,black_70%,transparent)]" />
            <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3 rounded-full bg-white/30 p-1.5 backdrop-blur">
              <Link href="/diagnostico" className="flex items-center gap-1.5 rounded-full px-5 py-2.5 text-[14px] font-semibold text-white" style={{ background: OR }}>
                Diagnóstico <Arrow />
              </Link>
              <Link href="/diagnostico" className="rounded-full border border-white bg-white px-5 py-2.5 text-[14px] font-semibold">
                Escribinos
              </Link>
            </div>
          </div>
          <div className="hidden pb-24 text-right md:block">
            <p className="text-[2rem] leading-none font-bold">25 años</p>
            <p className="text-[14px] text-[#555]">en servicios y hotelería</p>
          </div>
        </div>
      </section>

      {/* Servicios en bloque oscuro */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="rounded-[36px] p-8 text-white md:p-12" style={{ background: DARK }}>
          <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-8 md:flex-row md:items-end">
            <h2 className="text-[2.2rem] font-semibold">
              Nuestros <span style={{ color: OR }}>servicios</span>
            </h2>
            <p className="max-w-sm text-[14px] text-white/70">Individual, grupal o in-company. Presencial en CABA y GBA, online en todo el país.</p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {SERVICIOS.map((s, i) => (
              <div key={s.t} className="relative overflow-hidden rounded-[24px] p-5" style={{ background: i === 1 ? OR : "#2b2b2b" }}>
                <p className="text-[1.25rem] font-medium">{s.t}</p>
                <img src={foto(s.foto, 700)} alt="" className="mt-5 aspect-[4/3] w-full rounded-[14px] object-cover" />
                <span className="absolute right-4 bottom-4 grid h-12 w-12 place-items-center rounded-full text-white" style={{ background: i === 1 ? DARK : "#3a3a3a" }}>
                  <Arrow />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Línea de tiempo */}
      <section className="mx-auto max-w-5xl px-4 py-24">
        <h2 className="text-center text-[2.2rem] font-medium">De dónde venimos</h2>
        <ol className="mt-14 space-y-12">
          {EXPERIENCIA.map((e, i) => (
            <li key={e.quien} className="grid grid-cols-[1fr_auto_1.3fr] gap-6 md:gap-10">
              <div>
                <p className="text-[1.3rem] font-semibold">{e.quien}</p>
                <p className="mt-1 text-[14px] text-[#777]">{e.donde}</p>
              </div>
              <div className="flex flex-col items-center">
                <span className="grid h-7 w-7 place-items-center rounded-full border-2" style={{ borderColor: i === 1 ? DARK : OR }}>
                  <span className="h-3 w-3 rounded-full" style={{ background: i === 1 ? DARK : OR }} />
                </span>
                {i < EXPERIENCIA.length - 1 && <span className="mt-2 w-px flex-1 border-l-2 border-dashed border-[#c9c9c9]" />}
              </div>
              <div>
                <p className="text-[1.3rem] font-semibold">{e.rol}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-[#666]">{e.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Cinta inclinada */}
      <div className="-rotate-2 overflow-hidden py-4 text-white" style={{ background: OR }}>
        <div className="marquee gap-8 text-[1.6rem] font-semibold whitespace-nowrap">
          {[...CINTA, ...CINTA, ...CINTA, ...CINTA].map((c, i) => (
            <span key={i} className="flex items-center gap-8">
              {c} <span>✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Testimonios */}
      <section className="mx-auto max-w-6xl px-4 py-24">
        <div className="rounded-[36px] px-6 py-14 text-center text-white md:px-12" style={{ background: DARK }}>
          <h2 className="text-[2rem] font-medium">
            Testimonios que hablan de <span style={{ color: OR }}>resultados</span>
          </h2>
          <div className="mt-10 grid gap-5 text-left md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-[20px] bg-[#2b2b2b] p-6">
                <p className="text-[2rem] leading-none font-bold" style={{ color: OR }}>“</p>
                <p className="mt-1 text-[14px] text-white/80">
                  <Dato>testimonio real</Dato>
                </p>
                <p className="mt-5 text-[13px] font-semibold">Nombre · Inmobiliaria</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-24 text-center">
          <h2 className="text-[2.2rem] font-semibold">
            ¿Tenés una oficina para ordenar? <span style={{ color: OR }}>Hablemos</span>
          </h2>
          <div className="mx-auto mt-8 flex max-w-lg items-center gap-2 rounded-full border-2 bg-white p-1.5 pl-5" style={{ borderColor: OR }}>
            <span className="flex-1 text-left text-[14px] text-[#999]">Tu email</span>
            <Link href="/diagnostico" className="rounded-full px-6 py-3 text-[14px] font-semibold text-white" style={{ background: OR }}>
              Enviar
            </Link>
          </div>
        </div>
      </section>
      <footer className="py-10 text-center text-[13px] text-[#777]">© 2026 ADN Inmobiliario</footer>
      <PropuestaNav n={4} />
    </div>
  );
}
