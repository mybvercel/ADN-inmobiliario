/* eslint-disable @next/next/no-img-element */
// Propuesta 2 · calco de la referencia «Speaker»: azul noche, Montserrat, retrato en blanco y negro
// con formas celestes, tarjeta de datos que monta sobre el hero, tarjetas por público, texto calado gigante.
import type { Metadata } from "next";
import Link from "next/link";
import { Montserrat } from "next/font/google";
import { Logo } from "@/components/brand";
import { Dato } from "@/components/ui";
import { Helix } from "@/components/propuestas/helix";
import { PropuestaNav } from "@/components/propuestas/nav";
import { foto } from "@/lib/fotos";
import { DATOS, RETRATOS, retrato } from "@/lib/propuestas";

const sans = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--p2-sans" });
export const metadata: Metadata = { title: "Propuesta 2 · Speaker", robots: { index: false } };

const NAVY = "#0b1a4a";
const SKY = "#5d9cc0";
const BLUE = "#2563eb";

const S = ({ children }: { children: React.ReactNode }) => (
  <span className="font-bold" style={{ color: SKY }}>
    {children}
  </span>
);

const PUBLICOS = [
  { t: "Dueños", d: "Que la oficina funcione sin vos: procesos, roles y un tablero para decidir.", tag: "Ordenar la oficina", foto: RETRATOS.gonzalo },
  { t: "Brokers", d: "Un equipo que trabaje igual: método de captación y seguimiento.", tag: "Liderar el equipo", foto: RETRATOS.extra2 },
  { t: "Agentes", d: "Más exclusivas y menos improvisación: guiones y rutina semanal.", tag: "Captar mejor", foto: RETRATOS.extra1 },
  { t: "Franquicias", d: "El método de la marca bajado a cada oficina y a cada agente.", tag: "Escalar el método", foto: RETRATOS.extra3 },
];

const ICONOS = [
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  "M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4",
  "M4 20V10M10 20V4M16 20v-7M22 20H2",
  "M12 2v4M5 8l3 2M19 8l-3 2M7 21h10l-1-7H8z",
];

export default function Propuesta2() {
  return (
    <div className={`overflow-x-clip ${sans.variable} bg-[#faf7f3] text-[#1b2140]`} style={{ fontFamily: "var(--p2-sans)" }}>
      {/* HERO azul */}
      <section className="relative overflow-hidden pb-40 text-white" style={{ background: NAVY, clipPath: "polygon(0 0,100% 0,100% 88%,0 100%)" }}>
        <Helix className="absolute top-0 left-[38%] h-full opacity-25" width={220} height={760} a="#9cc3da" b="#ffffff" rung="#9cc3da" labels={false} turns={2.2} rungs={20} />
        <header className="relative mx-auto flex h-20 max-w-6xl items-center justify-between px-5">
          <span className="text-[22px]">
            <Logo />
          </span>
          <nav className="hidden gap-8 text-[11px] font-semibold tracking-[0.08em] uppercase md:flex">
            <span>Nosotros</span>
            <span>Programas</span>
            <span>Recursos</span>
            <span>Equipo</span>
            <span>Contacto</span>
          </nav>
        </header>
        <div className="relative mx-auto grid max-w-6xl items-end gap-10 px-5 pt-10 md:grid-cols-[1.05fr_0.95fr]">
          <div className="pb-10">
            <h1 className="text-[2.7rem] leading-[1.08] font-bold tracking-[-0.03em] md:text-[3.9rem]">
              Cada inmobiliaria tiene su <S>ADN</S> y se puede entrenar.
            </h1>
            <Link href="/diagnostico" className="mt-10 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[12px] font-semibold tracking-[0.06em] text-white uppercase" style={{ background: BLUE }}>
              Pedí tu diagnóstico →
            </Link>
          </div>
          <div className="relative mx-auto h-[420px] w-[340px] md:h-[480px] md:w-[380px]">
            <span className="absolute top-16 right-0 h-56 w-44 rounded-[48px]" style={{ background: "#8fa5c4" }} />
            <span className="absolute right-[-30px] bottom-6 h-40 w-36 rounded-b-[60px] rounded-tl-[60px]" style={{ background: SKY }} />
            <img src={retrato(RETRATOS.gonzalo, 800)} alt="" className="absolute inset-x-6 bottom-0 h-[92%] w-[85%] rounded-t-[160px] object-cover grayscale" />
          </div>
        </div>
      </section>

      {/* Tarjeta de datos */}
      <section className="relative z-10 mx-auto -mt-28 max-w-5xl px-5">
        <div className="grid gap-6 rounded-[18px] bg-white p-8 shadow-[0_30px_60px_-30px_rgb(11_26_74/0.35)] sm:grid-cols-2 md:grid-cols-4 md:divide-x md:divide-[#e6e6ee] md:p-10">
          {DATOS.map((d, i) => (
            <div key={d.t} className="md:px-5">
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke={NAVY} strokeWidth="1.2" aria-hidden>
                <path d={ICONOS[i]} />
              </svg>
              <p className="font-semibold tracking-[-0.02em] mt-3 text-[1.4rem]">
                {d.n}
              </p>
              <p className="mt-1 text-[12px] leading-snug text-[#5a6078]">{d.t}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Públicos */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="font-semibold tracking-[-0.02em] mx-auto max-w-2xl text-center text-[2rem] leading-tight md:text-[2.5rem]">
          Consultoría, capacitación y coaching para…
        </h2>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          {PUBLICOS.map((p) => (
            <article key={p.t}>
              <div className="relative h-64 overflow-hidden rounded-[22px]" style={{ background: NAVY }}>
                <span className="font-semibold tracking-[-0.02em] absolute inset-0 text-[5rem] leading-none text-white/5 select-none" aria-hidden>
                  ADN ADN ADN ADN
                </span>
                <img src={retrato(p.foto, 500)} alt="" className="absolute bottom-0 left-1/2 h-[88%] w-[78%] -translate-x-1/2 rounded-t-[90px] object-cover grayscale" />
                <span className="absolute top-8 left-3 -rotate-[8deg] bg-white/90 px-2 py-1 text-[11px] font-semibold text-[#1b2140] shadow">{p.tag}</span>
              </div>
              <p className="font-semibold tracking-[-0.02em] mt-4 flex items-center gap-2 text-[1.15rem]">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: SKY }} />
                {p.t}
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#5a6078]">{p.d}</p>
              <Link href="/diagnostico" className="mt-3 inline-block text-[11px] font-semibold tracking-[0.06em] uppercase" style={{ color: BLUE }}>
                Conocé más →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Texto calado + foto (sin video) */}
      <section className="relative overflow-hidden pb-24">
        <p className="pointer-events-none text-center text-[clamp(4rem,14vw,12rem)] leading-none font-bold text-transparent select-none" style={{ WebkitTextStroke: "1.5px #b9bccb" }} aria-hidden>
          tu oficina
        </p>
        <div className="relative mx-auto -mt-[4vw] max-w-4xl px-5">
          <span className="absolute -top-10 -left-4 h-48 w-48 rounded-[50px]" style={{ background: SKY }} />
          <span className="absolute -right-4 -bottom-10 h-48 w-48 rounded-full" style={{ background: SKY }} />
          <div className="relative overflow-hidden rounded-[22px]">
            <img src={foto("1557804506-669a67965ba0", 1600)} alt="" className="aspect-[16/9] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0b1a4a]/90 via-[#0b1a4a]/50 to-transparent" />
            <p className="font-semibold tracking-[-0.02em] absolute bottom-8 left-8 max-w-md text-[2rem] leading-[1.15] text-white md:text-[2.8rem]">
              Líderes que <S>inspiran</S>, equipos que <S>venden</S>.
            </p>
          </div>
        </div>
        <p className="mt-16 text-center text-[11px] font-semibold tracking-[0.1em] text-[#1b2140] uppercase">Formación de nuestros socios</p>
        <div className="mx-auto mt-5 flex max-w-4xl flex-wrap justify-center gap-3 px-5">
          {["Coaches ICF", "AACOP", "Martillero UTN", "Mentor RGM", "App Rumbo"].map((c) => (
            <span key={c} className="rounded-[10px] bg-white px-6 py-3.5 text-[13px] font-semibold shadow-[0_10px_24px_-16px_rgb(0_0_0/0.35)]">
              {c}
            </span>
          ))}
        </div>
      </section>

      {/* Testimonios */}
      <section className="pt-32 pb-24 text-white" style={{ background: NAVY, clipPath: "polygon(0 12%,100% 0,100% 100%,0 100%)" }}>
        <h2 className="font-semibold tracking-[-0.02em] mx-auto max-w-xl px-5 text-center text-[2rem] leading-tight md:text-[2.5rem]">
          Lo que cuentan las inmobiliarias que <S>trabajaron</S> con nosotros
        </h2>
        <div className="mx-auto mt-12 grid max-w-5xl gap-5 px-5 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="rounded-[18px] bg-white p-7 text-[#1b2140]">
              <p className="text-[14px] leading-relaxed">
                <Dato>testimonio real de un cliente</Dato>
              </p>
              <p className="mt-5 text-[13px] font-semibold">Nombre · Inmobiliaria · Ciudad</p>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/diagnostico" className="inline-flex rounded-full px-7 py-3.5 text-[12px] font-semibold tracking-[0.06em] uppercase" style={{ background: BLUE }}>
            Pedí tu diagnóstico →
          </Link>
        </div>
        <p className="mt-20 text-center text-[12px] text-white/60">© 2026 ADN Inmobiliario</p>
      </section>
      <PropuestaNav n={2} />
    </div>
  );
}
