/* eslint-disable @next/next/no-img-element */
// Propuesta 6 · «La hélice del método». Rediseño de la versión laboratorio: azul de ADN y dorado (sus posts de Instagram),
// Montserrat, y la hélice acostada como el proceso comercial (las hebras se cruzan en cada etapa).
import type { Metadata } from "next";
import Link from "next/link";
import { Montserrat } from "next/font/google";
import { Logo } from "@/components/brand";
import { ETAPAS_CICLO, HelixRibbon } from "@/components/propuestas/helix-ribbon";
import { PropuestaNav } from "@/components/propuestas/nav";
import { foto } from "@/lib/fotos";
import { HERO, PASOS, PILARES, SOCIOS, retrato } from "@/lib/propuestas";

const font = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
export const metadata: Metadata = { title: "Propuesta 6 · Hélice", robots: { index: false } };

const NAVY = "#0a1f44";
const GOLD = "#c99a2e";
const BG = "#f5f3ee";

const FOTOS_PILAR = ["1573167507387-6b4b98cb7c13", "1557804506-669a67965ba0", "1551135049-8a33b5883817"];
const CREDENCIALES = ["Coaches certificados ICF", "Coach ontológica AACOP", "Martillero y Corredor Público UTN", "Mentor RGM", "Hotelería internacional"];

export default function Propuesta6() {
  return (
    <div className={`overflow-x-clip ${font.className} text-[#14182a]`} style={{ background: BG }}>
      <header className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">
        <span className="text-[22px]" style={{ color: NAVY }}>
          <Logo sub={false} />
        </span>
        <nav className="hidden gap-9 text-[14px] font-medium md:flex">
          <span>Programas</span>
          <span>Método</span>
          <span>Equipo</span>
          <span>Recursos</span>
        </nav>
        <Link href="/diagnostico" className="rounded-full px-5 py-3 text-[14px] font-semibold text-white" style={{ background: NAVY }}>
          Pedí tu diagnóstico
        </Link>
      </header>

      {/* Hero: título, hélice-proceso a todo el ancho, etapas alineadas a cada cruce */}
      <section className="flex flex-col justify-between pt-10 md:min-h-[calc(100svh-80px)] md:pt-14">
        <div className="mx-auto grid w-full max-w-7xl items-end gap-10 px-5 md:grid-cols-[1fr_auto] md:px-8">
          <h1 className="text-[3.1rem] leading-[0.98] font-extrabold tracking-[-0.045em] md:text-[clamp(4rem,7.4vw,7rem)]" style={{ color: NAVY }}>
            Cada inmobiliaria
            <br />
            tiene su <span style={{ color: GOLD }}>ADN.</span>
          </h1>
          <div className="flex flex-col items-start gap-4 md:items-end md:pb-4">
            <Link href="/diagnostico" className="rounded-full px-8 py-4 text-[15px] font-semibold text-white" style={{ background: GOLD }}>
              {HERO.cta} →
            </Link>
            <Link href="/diagnostico#autodiagnostico" className="text-[14px] font-semibold underline underline-offset-4" style={{ color: NAVY }}>
              Hacé el autodiagnóstico
            </Link>
          </div>
        </div>

        <div className="mt-12 md:mt-6">
          <HelixRibbon a={NAVY} b={GOLD} bg={BG} className="block h-auto w-full" />
          <ol className="mx-auto mt-2 hidden grid-cols-5 md:grid">
            {ETAPAS_CICLO.map((e, i) => (
              <li key={e} className="text-center">
                <span className="text-[13px] font-bold" style={{ color: GOLD }}>
                  0{i + 1}
                </span>
                <p className="mt-1 text-[17px] font-semibold" style={{ color: NAVY }}>
                  {e}
                </p>
              </li>
            ))}
          </ol>
          <ol className="mx-auto mt-4 grid max-w-md grid-cols-3 gap-y-3 px-5 md:hidden">
            {ETAPAS_CICLO.map((e, i) => (
              <li key={e} className="text-[14px] font-semibold" style={{ color: NAVY }}>
                <span style={{ color: GOLD }}>0{i + 1}</span> {e}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-12 border-t border-[#ddd8cc]">
          <ul className="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-8 gap-y-3 px-5 py-6 text-[14px] font-medium text-[#4a5068] md:px-8">
            {CREDENCIALES.map((c) => (
              <li key={c} className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full" style={{ background: GOLD }} />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pilares: filas a lo ancho */}
      <section className="text-white" style={{ background: NAVY }}>
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
          <h2 className="max-w-3xl text-[2.4rem] leading-[1.05] font-bold tracking-[-0.035em] md:text-[3.6rem]">
            Te ayudamos a que el tuyo tenga<span style={{ color: GOLD }}>…</span>
          </h2>
          <ul className="mt-14 border-t border-white/15">
            {PILARES.map((p, i) => (
              <li key={p.t} className="grid items-center gap-6 border-b border-white/15 py-8 md:grid-cols-[80px_1.3fr_1fr_200px] md:gap-10">
                <span className="text-[1.1rem] font-bold" style={{ color: GOLD }}>
                  0{i + 1}
                </span>
                <p className="text-[2rem] leading-[1.05] font-bold tracking-[-0.03em] md:text-[2.7rem]">{p.t}</p>
                <p className="text-[15px] leading-relaxed text-white/75">{p.d}</p>
                <img src={foto(FOTOS_PILAR[i], 500)} alt="" className="hidden aspect-[4/3] w-full rounded-[14px] object-cover grayscale md:block" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Método + socios */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="text-[2.4rem] leading-[1.05] font-bold tracking-[-0.035em] md:text-[3.2rem]" style={{ color: NAVY }}>
              Cómo trabajamos con tu oficina
            </h2>
            <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-2">
              {PASOS.map((p, i) => (
                <li key={p.t} className="border-t-2 pt-4" style={{ borderColor: i === 0 ? GOLD : "#ddd8cc" }}>
                  <span className="text-[13px] font-bold" style={{ color: GOLD }}>
                    0{i + 1}
                  </span>
                  <p className="mt-1 text-[1.25rem] font-bold" style={{ color: NAVY }}>
                    {p.t}
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#4a5068]">{p.d}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-4 self-end lg:max-w-none">
            {SOCIOS.map((s, i) => (
              <figure key={s.nombre} className={i === 1 ? "lg:-mt-12" : "lg:mt-6"}>
                <img src={retrato(s.foto, 600)} alt="" className="aspect-[3/4] w-full rounded-[16px] object-cover" />
                <figcaption className="mt-3">
                  <p className="text-[15px] leading-tight font-bold" style={{ color: NAVY }}>
                    {s.nombre}
                  </p>
                  <p className="mt-1 text-[13px] leading-snug text-[#4a5068]">{s.rol}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Cierre */}
      <section className="text-white" style={{ background: NAVY }}>
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 px-5 py-20 md:flex-row md:items-end md:px-8">
          <p className="max-w-3xl text-[2.6rem] leading-[1.02] font-bold tracking-[-0.04em] md:text-[4.2rem]">
            ¿Cuál es el <span style={{ color: GOLD }}>ADN</span> de tu inmobiliaria?
          </p>
          <Link href="/diagnostico" className="self-start rounded-full px-8 py-4 text-[15px] font-semibold text-white md:self-end" style={{ background: GOLD }}>
            {HERO.cta} →
          </Link>
        </div>
        <p className="border-t border-white/10 py-6 text-center text-[13px] text-white/50">© 2026 ADN Inmobiliario</p>
      </section>
      <PropuestaNav n={6} />
    </div>
  );
}
