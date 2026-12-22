/* eslint-disable @next/next/no-img-element */
// Propuesta 5 · calco de la referencia «Agencia»: barra superior verde con esquina lima, collage de fotos en blanco y negro
// con recortes, sello giratorio, barras de progreso, números y servicios en bloque verde oscuro.
import type { Metadata } from "next";
import Link from "next/link";
import { Montserrat } from "next/font/google";
import { Logo } from "@/components/brand";
import { Helix } from "@/components/propuestas/helix";
import { PropuestaNav } from "@/components/propuestas/nav";
import { foto } from "@/lib/fotos";
import { DATOS, HERO, PILARES } from "@/lib/propuestas";

const font = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
export const metadata: Metadata = { title: "Propuesta 5 · Agencia", robots: { index: false } };

const VERDE = "#1f3b2c";
const LIMA = "#c6f432";

const COLLAGE = [
  { id: "1573164574511-73c773193279", clip: "polygon(14% 0,100% 0,100% 100%,0 100%,0 14%)" },
  { id: "1758691736979-ff263c04b3d1", clip: "polygon(0 0,100% 0,100% 100%,0 100%)" },
  { id: "1541746972996-4e0b0f43e02a", clip: "polygon(0 0,88% 0,100% 16%,100% 100%,0 100%)" },
  { id: "1568992688065-536aad8a12f6", clip: "polygon(0 0,100% 0,100% 100%,0 100%)" },
  { id: "1551135049-8a33b5883817", clip: "polygon(0 0,100% 0,100% 84%,88% 100%,0 100%)" },
];

const EJEMPLO = [
  ["Captación", 38],
  ["Seguimiento", 25],
  ["Equipo", 55],
  ["Atención al cliente", 70],
] as const;

function SelloGiratorio({ className = "" }: { className?: string }) {
  return (
    <span className={`relative grid place-items-center rounded-full ${className}`} style={{ background: VERDE }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-[spin_16s_linear_infinite]" aria-hidden>
        <path id="p5-circ" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0" fill="none" />
        <text fontSize="9.5" fontWeight="600" fill="#fff" letterSpacing="2">
          <textPath href="#p5-circ">COACHING INMOBILIARIO · ADN · </textPath>
        </text>
      </svg>
      <span className="grid h-9 w-9 place-items-center rounded-full text-[11px] font-bold" style={{ background: LIMA, color: VERDE }}>
        ADN
      </span>
    </span>
  );
}

export default function Propuesta5() {
  return (
    <div className={`overflow-x-clip ${font.className} bg-white text-[#1b1f1c]`}>
      {/* Barra superior */}
      <div className="relative text-[12px] text-white" style={{ background: VERDE }}>
        <div className="mx-auto flex h-10 max-w-6xl items-center gap-6 px-5">
          <span>WhatsApp 11 6191-3831</span>
          <span className="hidden sm:inline">@adn.inmobiliario.consultora</span>
          <span className="hidden md:inline">Buenos Aires · online en todo el país</span>
        </div>
        <span className="absolute inset-y-0 right-0 hidden w-[22%] md:block" style={{ background: LIMA, clipPath: "polygon(12% 0,100% 0,100% 100%,0 100%)" }} />
      </div>
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <span className="text-[19px]" style={{ color: VERDE }}>
          <Logo sub={false} />
        </span>
        <nav className="hidden gap-7 text-[13px] text-[#555] md:flex">
          <span className="font-semibold" style={{ color: VERDE }}>
            Inicio
          </span>
          <span>Programas</span>
          <span>Equipo</span>
          <span>Recursos</span>
          <span>Contacto</span>
        </nav>
        <Link href="/diagnostico" className="rounded-full px-5 py-2.5 text-[13px] font-semibold text-white" style={{ background: VERDE }}>
          Pedí tu diagnóstico
        </Link>
      </header>

      {/* Hero: título grande, datos abajo, collage que ocupa toda la altura */}
      <section className="bg-[#efefed]">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:min-h-[calc(100svh-104px)] md:grid-cols-[1.05fr_0.95fr] md:py-16">
          <div className="flex flex-col justify-between gap-12">
            <div className="md:pt-6">
              <h1 className="text-[3rem] leading-[1.02] font-bold tracking-[-0.035em] md:text-[4.6rem]">{HERO.titulo}</h1>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <Link href="/diagnostico" className="rounded-full px-7 py-4 text-[15px] font-semibold text-white" style={{ background: VERDE }}>
                  {HERO.cta} →
                </Link>
                <Link href="/diagnostico#autodiagnostico" className="text-[15px] font-semibold underline underline-offset-4">
                  Autodiagnóstico
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 border-t border-[#d5d8d5] pt-8">
              {DATOS.map((d) => (
                <div key={d.t}>
                  <p className="text-[2.4rem] leading-none font-bold tracking-[-0.03em]">{d.n}</p>
                  <p className="mt-1.5 text-[13px] leading-snug text-[#5b605c]">{d.t}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative grid h-[460px] grid-cols-[0.9fr_1.1fr] gap-3 md:h-auto md:min-h-[560px]">
            <div className="grid grid-rows-[1fr_1.25fr] gap-3 pt-16">
              {COLLAGE.slice(0, 2).map((c) => (
                <img key={c.id} src={foto(c.id, 700)} alt="" className="h-full w-full object-cover grayscale" style={{ clipPath: c.clip }} />
              ))}
            </div>
            <div className="grid grid-rows-3 gap-3 pb-10">
              {COLLAGE.slice(2).map((c) => (
                <img key={c.id} src={foto(c.id, 700)} alt="" className="h-full w-full object-cover grayscale" style={{ clipPath: c.clip }} />
              ))}
            </div>
            <div className="absolute top-[40%] left-[45%] -translate-x-1/2">
              <SelloGiratorio className="h-28 w-28 ring-[10px] ring-[#efefed]" />
            </div>
            <span className="absolute right-[-6px] bottom-0 text-[2.6rem] leading-none" style={{ color: LIMA }}>
              ✦
            </span>
          </div>
        </div>
      </section>

      {/* Nosotros */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="mx-auto max-w-xl text-center text-[2rem] leading-tight font-semibold md:text-[2.4rem]">Entrenamos la parte de la inmobiliaria que nadie entrena</h2>
        <div className="mt-14 grid items-center gap-12 md:grid-cols-2">
          <div className="relative grid gap-4">
            <img src={foto("1630487656049-6db93a53a7e9", 800)} alt="" className="aspect-[16/9] w-[85%] rounded-[18px] object-cover grayscale" />
            <img src={foto("1573167507387-6b4b98cb7c13", 900)} alt="" className="aspect-[16/8] w-full rounded-[18px] object-cover grayscale" />
            <SelloGiratorio className="absolute top-[30%] right-2 h-24 w-24 ring-8 ring-white" />
          </div>
          <div>
            <p className="text-[15px] leading-relaxed text-[#5b605c]">
              Arrancamos con un diagnóstico de tu oficina: cómo captan, cómo hacen seguimiento y quién hace qué. Así se ve un resultado de ejemplo:
            </p>
            <ul className="mt-8 space-y-6">
              {EJEMPLO.map(([t, v]) => (
                <li key={t}>
                  <div className="flex justify-between text-[14px] font-semibold">
                    <span>{t}</span>
                    <span>{v}%</span>
                  </div>
                  <div className="relative mt-2 h-1.5 rounded-full bg-[#e5e7e5]">
                    <div className="h-full rounded-full" style={{ width: `${v}%`, background: VERDE }} />
                    <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white" style={{ left: `${v}%`, background: LIMA, boxShadow: `0 0 0 1px ${VERDE}` }} />
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/diagnostico" className="mt-10 inline-block rounded-full px-6 py-3 text-[14px] font-semibold text-white" style={{ background: VERDE }}>
              Quiero el mío →
            </Link>
          </div>
        </div>
      </section>

      {/* Servicios: tarjetas a lo ancho y la hélice en su propia columna */}
      <section className="text-white" style={{ background: VERDE }}>
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-[1fr_190px]">
          <div className="flex flex-col">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <h2 className="max-w-lg text-[2.4rem] leading-[1.05] font-bold tracking-[-0.03em] md:text-[3rem]">Lo que trabajamos en tu oficina</h2>
              <Link href="/diagnostico" className="self-start rounded-full bg-white px-6 py-3 text-[14px] font-semibold md:self-end" style={{ color: VERDE }}>
                Ver programas →
              </Link>
            </div>
            <div className="mt-12 grid flex-1 gap-5 md:grid-cols-3">
              {PILARES.map((p, i) => {
                const hl = i === 1;
                return (
                  <div key={p.t} className="flex flex-col overflow-hidden rounded-[20px]" style={{ background: hl ? LIMA : "#2b4a39", color: hl ? VERDE : "#fff" }}>
                    <div className="p-7">
                      <p className="text-[1.4rem] leading-tight font-bold tracking-[-0.02em]">{p.t}</p>
                      <p className={`mt-3 text-[14px] leading-relaxed ${hl ? "" : "text-white/75"}`}>{p.d}</p>
                    </div>
                    <img src={foto(["1557804506-669a67965ba0", "1758518731706-be5d5230e5a5", "1551135049-8a33b5883817"][i], 700)} alt="" className="min-h-[220px] w-full flex-1 object-cover grayscale" />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="relative hidden lg:block">
            <Helix className="absolute inset-0 h-full w-full" width={190} height={640} a={LIMA} b="#ffffff" rung={LIMA} labelBg={LIMA} labelColor={VERDE} turns={1.6} rungs={11} />
          </div>
        </div>
      </section>
      <footer className="bg-[#16291f] py-10 text-center text-[13px] text-white/60">© 2026 ADN Inmobiliario</footer>
      <PropuestaNav n={5} />
    </div>
  );
}
