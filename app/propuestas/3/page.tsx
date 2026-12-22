/* eslint-disable @next/next/no-img-element */
// Propuesta 3 · calco de la referencia «Bloom Coaching»: barra lila, dos fotos cálidas, marca gigante,
// sello festoneado, cinta curva que corre, titulares apretados con palabras en itálica serif.
import type { Metadata } from "next";
import Link from "next/link";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import { Helix } from "@/components/propuestas/helix";
import { PropuestaNav } from "@/components/propuestas/nav";
import { CINTA, HERO, PILARES, RETRATOS, retrato } from "@/lib/propuestas";

const tight = Inter_Tight({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--p3-sans" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--p3-serif" });
export const metadata: Metadata = { title: "Propuesta 3 · Bloom", robots: { index: false } };

const LILA = "#d9c4e6";
const AMARILLO = "#efe48d";
const I = ({ children }: { children: React.ReactNode }) => (
  <em className="font-normal tracking-[-0.01em] italic" style={{ fontFamily: "var(--p3-serif)" }}>
    {children}
  </em>
);

function Sello({ texto, color, className = "" }: { texto: string; color: string; className?: string }) {
  const pts = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const rr = i % 2 ? 46 : 50;
    return `${(50 + rr * Math.cos(a)).toFixed(2)},${(50 + rr * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <span className={`grid place-items-center ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
        <polygon points={pts} fill={color} />
      </svg>
      <span className="relative text-center text-[11px] leading-tight font-bold tracking-[0.12em] uppercase">{texto}</span>
    </span>
  );
}

function CintaCurva() {
  const texto = Array.from({ length: 4 }, () => CINTA.join("  ✳  ")).join("  ✳  ");
  return (
    <svg viewBox="0 0 1200 220" className="absolute inset-x-0 bottom-0 w-full" aria-hidden>
      <path id="p3-curva" d="M-20 60 C 300 200, 800 200, 1220 40" fill="none" />
      <path d="M-20 60 C 300 200, 800 200, 1220 40" fill="none" stroke={LILA} strokeWidth="46" />
      <text fontSize="22" fontWeight="600" fill="#3a2b45" dy="8" style={{ fontFamily: "var(--p3-sans)" }}>
        <textPath href="#p3-curva" startOffset="0">
          {texto}
          <animate attributeName="startOffset" from="0" to="-1400" dur="30s" repeatCount="indefinite" />
        </textPath>
      </text>
    </svg>
  );
}

export default function Propuesta3() {
  return (
    <div className={`overflow-x-clip ${tight.variable} ${serif.variable} bg-[#f3efe9] text-[#1d1a1f]`} style={{ fontFamily: "var(--p3-sans)" }}>
      <header className="flex h-14 items-center justify-between px-5 md:px-8" style={{ background: LILA }}>
        <span className="text-[22px] font-extrabold tracking-[-0.04em]">ADN</span>
        <nav className="hidden gap-7 text-[11px] font-semibold tracking-[0.12em] uppercase md:flex">
          <span>Inicio</span>
          <span>Nosotros</span>
          <span>Programas</span>
          <span>Diagnóstico</span>
          <span>Recursos</span>
          <span>Contacto</span>
        </nav>
      </header>

      {/* Hero: dos fotos, marca gigante, sello y cinta */}
      <section className="relative h-[620px] overflow-hidden md:h-[680px]">
        <div className="absolute inset-0 grid grid-cols-2">
          <img src={retrato(RETRATOS.maria, 1000)} alt="" className="h-full w-full object-cover" style={{ filter: "sepia(0.45) saturate(1.1) brightness(1.02)" }} />
          <img src={retrato(RETRATOS.gonzalo, 1000)} alt="" className="h-full w-full object-cover" style={{ filter: "sepia(0.45) saturate(1.1) brightness(1.02)" }} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-[#f3efe9]" />
        <Helix className="absolute top-0 left-1/2 h-[80%] -translate-x-1/2 opacity-60" width={180} height={520} a="#ffffff" b={LILA} rung="#ffffff" labels={false} turns={1.5} rungs={12} />
        <p className="absolute top-8 left-5 max-w-[15rem] text-[14px] leading-snug font-medium text-white md:left-8">
          Un espacio de coaching para inmobiliarias listas para dejar de hacer todo <I>solas</I>.
        </p>
        <Sello texto={"Pedí tu\ndiagnóstico"} color={AMARILLO} className="absolute top-10 right-6 h-24 w-24 whitespace-pre md:right-16 md:h-28 md:w-28" />
        <h1 className="absolute inset-x-0 top-[34%] text-center text-[4.2rem] leading-[0.82] font-extrabold tracking-[-0.06em] text-white drop-shadow-[0_4px_20px_rgb(0_0_0/0.25)] md:text-[8.5rem]">
          ADN
          <br />
          Inmobiliario
        </h1>
        <CintaCurva />
      </section>

      {/* Manifiesto */}
      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h2 className="text-[2.1rem] leading-[1.02] font-bold tracking-[-0.05em] md:text-[3.2rem]">
          Somos una <I>consultora</I> que entrena inmobiliarias. Donde el método se encuentra con la gente, y ordenar <I>no</I> significa perder calidez.
        </h2>
        <p className="mx-auto mt-8 max-w-xl text-[14px] leading-relaxed text-[#4d4650]">{HERO.bajada} Consultoría, capacitación, mentoring y coaching. Presencial en CABA y GBA, online en todo el país.</p>
        <Link href="/diagnostico" className="mt-9 inline-block border border-[#b9ad5a] px-14 py-3 text-[11px] font-semibold tracking-[0.14em] text-[#6b6230] uppercase" style={{ background: AMARILLO }}>
          {HERO.cta}
        </Link>
      </section>

      {/* Hola, somos ADN */}
      <section className="mx-auto grid max-w-5xl items-center gap-12 px-5 pb-24 md:grid-cols-2">
        <div className="relative">
          <img src={retrato(RETRATOS.roberto, 900)} alt="" className="aspect-[4/5] w-full object-cover" style={{ filter: "sepia(0.35) saturate(1.05)" }} />
          <Sello texto="ADN" color="#b79bcc" className="absolute -top-6 -left-6 h-20 w-20 text-[18px]" />
        </div>
        <div>
          <h2 className="text-[3rem] leading-none font-bold tracking-[-0.05em] md:text-[4rem]">
            Hola, somos <I>ADN</I>.
          </h2>
          <p className="mt-6 text-[15px] leading-relaxed text-[#4d4650]">
            Gonzalo, María y Roberto. Tres socios, tres miradas sobre la misma oficina: los procesos, la conversación comercial y el liderazgo. Venimos de la hotelería internacional, de las ventas y de la consultoría de empresas.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/#equipo" className="rounded-full bg-white px-6 py-3 text-[11px] font-semibold tracking-[0.12em] uppercase shadow-sm">
              Conocenos ↗
            </Link>
            <Link href="/diagnostico" className="rounded-full px-6 py-3 text-[11px] font-semibold tracking-[0.12em] uppercase" style={{ background: LILA }}>
              Qué ofrecemos ↗
            </Link>
          </div>
        </div>
      </section>

      {/* Pilares */}
      <section className="px-5 py-24" style={{ background: LILA }}>
        <p className="text-center text-[4rem] leading-none md:text-[6rem]" style={{ fontFamily: "var(--p3-serif)" }}>
          <I>lo que entrenamos</I>
        </p>
        <div className="mx-auto mt-14 grid max-w-5xl gap-5 md:grid-cols-3">
          {PILARES.map((p) => (
            <div key={p.t} className="bg-[#f3efe9] p-8">
              <p className="text-[1.7rem] leading-[1.05] font-bold tracking-[-0.04em]">{p.t}</p>
              <p className="mt-4 text-[14px] leading-relaxed text-[#4d4650]">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-[#1d1a1f] px-5 py-16 text-center text-white">
        <p className="text-[2.6rem] leading-none font-bold tracking-[-0.05em] md:text-[4rem]">
          ¿Cuál es el <I>ADN</I> de tu oficina?
        </p>
        <Link href="/diagnostico" className="mt-8 inline-block px-12 py-3 text-[11px] font-semibold tracking-[0.14em] text-[#1d1a1f] uppercase" style={{ background: AMARILLO }}>
          {HERO.cta}
        </Link>
        <p className="mt-12 text-[12px] text-white/50">© 2026 ADN Inmobiliario</p>
      </footer>
      <PropuestaNav n={3} />
    </div>
  );
}
