/* eslint-disable @next/next/no-img-element */
// Propuesta 1 · calco de la referencia «Property»: blanco, verde, hero con corte en diagonal,
// barra de búsqueda, tarjetas con foto y sección de categorías sobre foto.
import type { Metadata } from "next";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Logo } from "@/components/brand";
import { Helix } from "@/components/propuestas/helix";
import { PropuestaNav } from "@/components/propuestas/nav";
import { foto } from "@/lib/fotos";
import { HERO, PILARES, SOCIOS, retrato } from "@/lib/propuestas";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });
export const metadata: Metadata = { title: "Propuesta 1 · Property", robots: { index: false } };

const G = "#0b6b45";

function Flecha({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`h-3.5 w-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

const PROGRAMAS = [
  { foto: "1758518731706-be5d5230e5a5", tag: "Para dueños", tagColor: "#16a34a", titulo: "Coaching para dueños de inmobiliaria", d: "Que la oficina funcione aunque vos no estés.", items: ["1 a 1", "Online", "Presencial CABA"] },
  { foto: "1557804506-669a67965ba0", tag: "Para equipos", tagColor: "#e2483d", titulo: "Capacitación in-company para equipos", d: "Captación, prelisting y seguimiento con tus casos.", items: ["Grupal", "Online", "En tu oficina"] },
];

const PERFILES = [
  { t: "Dueños", icon: "M4 20V9l8-5 8 5v11M9 20v-6h6v6" },
  { t: "Brokers", icon: "M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0M4 21c0-4 3.6-7 8-7s8 3 8 7" },
  { t: "Agentes", icon: "M3 8h18v12H3zM8 8V5h8v3M3 13h18" },
  { t: "Franquicias", icon: "M3 21V10l5-3 5 3v11M13 21V6l4-2 4 2v15M6 14h4M6 17h4M16 10h2M16 14h2" },
];

export default function Propuesta1() {
  return (
    <div className={`overflow-x-clip ${font.className} bg-white text-[#111]`}>
      {/* Nav */}
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/propuestas/1" className="text-[20px]" style={{ color: G }}>
          <Logo sub={false} />
        </Link>
        <nav className="hidden items-center gap-7 text-[14px] font-medium md:flex">
          <span style={{ color: G }}>Inicio</span>
          <span>Programas ⌄</span>
          <span>Método</span>
          <span>Recursos</span>
          <span>Contacto</span>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/diagnostico" className="hidden text-[14px] font-semibold sm:block" style={{ color: G }}>
            Pedí tu diagnóstico
          </Link>
          <span className="grid h-10 w-10 place-items-center rounded-full text-white" style={{ background: G }}>
            <Flecha />
          </span>
        </div>
      </header>

      {/* Hero con corte diagonal */}
      <section className="relative h-[560px] overflow-hidden md:h-[600px]" style={{ clipPath: "polygon(0 0,100% 0,100% 100%,0 82%)" }}>
        <img src={foto("1681949287382-052ea3954a51", 2000)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />
        <Helix className="absolute top-0 right-[6%] hidden h-full md:block" width={240} height={600} a="#ffffff" b="#7ee0a8" rung="#ffffff" labelBg="#ffffff" labelColor={G} turns={1.6} rungs={12} />
        <div className="relative mx-auto max-w-6xl px-5 pt-24 md:pt-28">
          <h1 className="max-w-xl text-[2.8rem] leading-[1.05] font-semibold tracking-[-0.02em] text-white md:text-[4rem]">{HERO.titulo}</h1>
          <p className="mt-5 max-w-md text-[16px] text-white/85">{HERO.bajada}</p>
          <Link href="/diagnostico" className="mt-9 inline-flex items-center gap-2 rounded-[3px] px-5 py-3 text-[14px] font-semibold text-white" style={{ background: G }}>
            {HERO.cta} <Flecha />
          </Link>
        </div>
      </section>

      {/* Barra tipo buscador */}
      <section className="mx-auto -mt-6 max-w-6xl px-5">
        <div className="grid gap-3 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="flex items-center gap-2 rounded-[4px] border border-[#e6e6e6] bg-white p-2 pl-4 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)]">
            <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#999]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <circle cx="9" cy="9" r="6" />
              <path d="m14 14 4 4" />
            </svg>
            <span className="flex-1 text-[14px] text-[#999]">¿Qué querés ordenar en tu oficina?</span>
            <Link href="/diagnostico" className="rounded-[3px] px-5 py-2.5 text-[14px] font-semibold text-white" style={{ background: G }}>
              Empezar
            </Link>
          </div>
          {["Tu rol", "Tamaño del equipo", "Prioridad"].map((t) => (
            <div key={t} className="flex items-center justify-between rounded-[4px] border border-[#e6e6e6] bg-white px-4 py-3.5 text-[14px] text-[#777]">
              {t}
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M4 4l8 8M12 5.5V12H5.5" />
              </svg>
            </div>
          ))}
        </div>
      </section>

      {/* Programas */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="text-center text-[2rem] font-semibold tracking-[-0.02em] md:text-[2.4rem]">Los programas más elegidos</h2>
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
          {PROGRAMAS.map((p) => (
            <article key={p.titulo} className="overflow-hidden rounded-[6px] border border-[#ececec] bg-white shadow-[0_12px_30px_-20px_rgb(0_0_0/0.3)]">
              <div className="relative aspect-[3/2]">
                <img src={foto(p.foto, 900)} alt="" className="h-full w-full object-cover" />
                <span className="absolute right-4 bottom-3 rounded-[3px] px-2 py-1 text-[11px] font-semibold text-white" style={{ background: p.tagColor }}>
                  {p.tag}
                </span>
              </div>
              <div className="p-5">
                <p className="text-[1.25rem] font-semibold" style={{ color: G }}>
                  {p.titulo}
                </p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-[#666]">
                  {p.items.map((i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: G }} />
                      {i}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[14px] text-[#444]">{p.d}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/diagnostico" className="inline-block rounded-[3px] border border-[#ddd] px-5 py-2.5 text-[14px] font-medium hover:border-[#111]">
            Ver todos los programas
          </Link>
        </div>
      </section>

      {/* Perfiles sobre foto con cortes */}
      <section className="relative py-36" style={{ clipPath: "polygon(0 8%,100% 0,100% 92%,0 100%)" }}>
        <img src={foto("1630487656049-6db93a53a7e9", 2000)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative mx-auto max-w-6xl px-5">
          <h2 className="text-center text-[1.6rem] font-semibold text-white md:text-[2rem]">Elegí tu lugar en la oficina</h2>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {PERFILES.map((p) => (
              <Link key={p.t} href="/diagnostico" className="flex flex-col items-center rounded-[4px] bg-white px-4 py-8 transition-transform hover:-translate-y-1">
                <span className="grid h-20 w-20 place-items-center rounded-full border border-[#e8e8e8]">
                  <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="#111" strokeWidth="1.4" aria-hidden>
                    <path d={p.icon} />
                  </svg>
                </span>
                <span className="mt-4 text-[15px] font-medium">{p.t}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pilares + equipo */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="text-center text-[2rem] font-semibold tracking-[-0.02em] md:text-[2.4rem]">Lo que trabajamos con vos</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PILARES.map((p, i) => (
            <div key={p.t} className="rounded-[6px] border border-[#ececec] p-7">
              <span className="text-[13px] font-semibold" style={{ color: G }}>
                0{i + 1}
              </span>
              <p className="mt-3 text-[1.2rem] font-semibold">{p.t}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-[#555]">{p.d}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-24 text-center text-[2rem] font-semibold tracking-[-0.02em] md:text-[2.4rem]">Quiénes te acompañan</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {SOCIOS.map((s) => (
            <article key={s.nombre} className="overflow-hidden rounded-[6px] border border-[#ececec]">
              <img src={retrato(s.foto, 700)} alt="" className="aspect-[4/3] w-full object-cover" />
              <div className="p-5">
                <p className="text-[1.1rem] font-semibold">{s.nombre}</p>
                <p className="mt-1 text-[14px] text-[#666]">{s.rol}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Cierre */}
      <section className="text-white" style={{ background: G }}>
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 md:flex-row md:items-center">
          <h2 className="max-w-xl text-[2rem] leading-tight font-semibold">¿Cuál es el ADN de tu inmobiliaria? Lo vemos en una llamada.</h2>
          <Link href="/diagnostico" className="inline-flex items-center gap-2 rounded-[3px] bg-white px-6 py-3 text-[14px] font-semibold" style={{ color: G }}>
            {HERO.cta} <Flecha />
          </Link>
        </div>
      </section>
      <footer className="bg-[#0a3d28] py-8 text-center text-[13px] text-white/70">© 2026 ADN Inmobiliario · Consultoría y coaching para inmobiliarias</footer>
      <PropuestaNav n={1} />
    </div>
  );
}
