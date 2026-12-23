/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";
import { SiteHeader } from "./brand";
import { foto as fotoUrl } from "@/lib/fotos";

/** Sello que gira (referencia «Agencia»). */
export function Sello({ className = "" }: { className?: string }) {
  return (
    <span className={`relative grid place-items-center rounded-full bg-ink ${className}`} aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-[spin_16s_linear_infinite] motion-reduce:animate-none">
        <path id="sello-circ" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0" fill="none" />
        <text fontSize="9.5" fontWeight="600" fill="#fff" letterSpacing="2">
          <textPath href="#sello-circ">COACHING INMOBILIARIO · ADN · </textPath>
        </text>
      </svg>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-turq text-[11px] font-bold text-ink">ADN</span>
    </span>
  );
}

/** Píldora blanca para datos cortos o filtros dentro de un hero. */
export function Pill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold shadow-[0_10px_24px_-16px_rgb(11_37_64/0.45)] ${className}`}>{children}</span>;
}

/**
 * Estilo para .fit-title: tamaño de letra para que el renglón más largo entre justo en su columna.
 * chars: caracteres del renglón más largo. col: fracción de la columna (1 = todo el ancho).
 * charsM: igual que chars pero para celular; si se pasa, los renglones no se parten nunca.
 * w y pad: ancho máximo del contenedor y lo que se descuenta (márgenes + separación entre columnas).
 */
export function fit({ chars, charsM, col = 1, w = 1152, pad = 112, max = "4rem" }: { chars: number; charsM?: number; col?: number; w?: number; pad?: number; max?: string }): CSSProperties {
  return { "--fit": (1 / (chars * 0.64)).toFixed(5), "--col": col, "--w": `${w}px`, "--pad": `${pad}px`, "--max": max, ...(charsM ? { "--fit-m": (1 / (charsM * 0.64)).toFixed(5) } : {}) } as CSSProperties;
}

/** Parte un texto en dos renglones por la palabra más cercana a la mitad. */
export function dosLineas(texto: string): [string, string] {
  const mid = texto.length / 2;
  let best = -1;
  for (let i = 0; i < texto.length; i++) if (texto[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return best < 0 ? [texto, ""] : [texto.slice(0, best), texto.slice(best + 1)];
}

/** Título de exactamente dos renglones. lines: los dos renglones; chars: largo del más largo. */
export function TwoLines({ lines, as: Tag = "h2", className = "", style }: { lines: [ReactNode, ReactNode]; as?: "h1" | "h2"; className?: string; style?: CSSProperties }) {
  return (
    <Tag className={`font-display fit-title leading-[1.06] ${className}`} style={style} {...(Tag === "h2" ? { "data-reveal": "", "data-efecto": "titulo" } : {})}>
      <span className="ln">{lines[0]}</span>
      <span className="ln">{lines[1]}</span>
    </Tag>
  );
}

/**
 * Hero de las páginas internas: título en dos renglones a la izquierda y, a la derecha, una foto en arco
 * con las formas geométricas de la marca (bloque celeste, círculo turquesa, sello).
 * Sin párrafo de descripción: lo que vaya debajo del título son datos cortos o acciones.
 */
export function PageHero({ lines, chars, children, foto }: { lines: [ReactNode, ReactNode]; chars: number; children?: ReactNode; foto?: string }) {
  return (
    <>
      <SiteHeader />
      <section className="overflow-x-clip bg-paper">
        <div className={`mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:px-8 md:py-20 ${foto ? "md:grid-cols-[1.24fr_0.76fr]" : ""}`}>
          <div>
            <TwoLines as="h1" lines={lines} className="tracking-[-0.035em]" style={fit({ chars, col: foto ? 0.62 : 1, pad: foto ? 112 : 64, max: foto ? "3.9rem" : "4.2rem" })} />
            {children && <div className="mt-9">{children}</div>}
          </div>
          {foto && (
            <div className="relative mx-auto hidden aspect-[4/5] w-full max-w-[320px] md:block">
              <span aria-hidden className="absolute -top-5 -left-8 h-44 w-36 rounded-[44px] bg-sky" />
              <span aria-hidden className="absolute -right-6 -bottom-6 h-40 w-40 rounded-full bg-turq" />
              <img src={fotoUrl(foto, 800)} alt="" className="absolute inset-0 h-full w-full rounded-t-[170px] rounded-b-[26px] object-cover grayscale" />
              <div className="absolute bottom-10 -left-10">
                <Sello className="h-24 w-24 ring-8 ring-paper" />
              </div>
            </div>
          )}
          {!foto && (
            <div aria-hidden className="relative hidden h-0 md:block">
              <span className="absolute -top-44 right-0 h-28 w-28 rounded-full bg-turq" />
              <span className="absolute -top-36 right-24 h-20 w-20 rounded-[24px] bg-sky" />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
