import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/brand";
import { CeroAdn } from "@/components/cero-adn";
import { TrackedLink } from "@/components/client";

export const metadata: Metadata = { title: "Página no encontrada", alternates: { canonical: null } };

const CADENAS: [string, string] = ["PÁGINA NO ENCONTRADA · ", "VOLVÉ AL INICIO · "];

export default function NoEncontrada() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero-fondo relative flex min-h-[calc(100svh-112px)] flex-col items-center justify-center overflow-hidden px-5 py-10 text-ink [--alto:clamp(136px,43vw,300px)] [--cuatro:1.05] md:[--alto:clamp(250px,min(42svh,35vw),380px)] md:[--cuatro:1.18]">
          {/* 4 · hélice en forma de 0 · 4. Sin transform ni relative: el lienzo se ubica contra la sección. */}
          <div aria-hidden className="font-display flex items-center justify-center pr-[0.056em] text-[calc(var(--alto)*var(--cuatro))] leading-none font-extrabold select-none">
            <span className="leading-[0.72]">4</span>
            <CeroAdn cadenas={CADENAS} className="h-[var(--alto)] w-[calc(var(--alto)*0.8)] shrink-0 -mx-[0.03em] md:mx-[0.01em]" />
            <span className="leading-[0.72]">4</span>
          </div>
          <h1 className="font-display relative z-10 mt-8 text-center text-[clamp(1.6rem,7.4vw,3.2rem)] leading-[1.1] md:mt-10">
            <span className="block">Esta página no está</span>
            <span className="block">en nuestro ADN.</span>
          </h1>
          <div className="relative z-10 mt-8 grid w-full max-w-[420px] gap-3 md:flex md:max-w-none md:justify-center">
            <TrackedLink ubicacion="404_inicio" href="/" className="btn btn-primary min-h-[58px] justify-center px-9 text-[17px]">
              Volver al inicio <span className="arrow" aria-hidden>⟶</span>
            </TrackedLink>
            <TrackedLink ubicacion="404_diagnostico" href="/diagnostico" className="btn btn-sky min-h-[58px] justify-center px-9 text-[17px]">
              Quiero mi diagnóstico
            </TrackedLink>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
