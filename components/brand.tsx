import Link from "next/link";
import type { ReactNode } from "react";
import { SITE, msgSocio, waLink } from "@/lib/site";
import { TrackedA, TrackedLink } from "./client";
import { NewsletterForm } from "./forms";
import { FaqFloat } from "./faq-float";

/** Isotipo ADN redibujado en SVG. Reemplazar por el archivo vectorial oficial cuando ADN lo envíe. */
export function Logo({
  className = "",
  sub = true,
}: {
  className?: string;
  sub?: boolean;
}) {
  return (
    <span
      className={`inline-flex flex-col items-start leading-none ${className}`}
      aria-label="ADN Inmobiliario"
    >
      <svg viewBox="0 0 116 40" className="h-[1.6em] w-auto" aria-hidden>
        <path d="M0 38 14 2h8l14 36h-8L18 12 8 38Z" fill="currentColor" />
        <path d="M12.5 38 18 24.5 23.5 38Z" fill="var(--color-sky)" />
        <path
          fillRule="evenodd"
          d="M41 2h13a18 18 0 0 1 0 36H41Zm8 8v20h5a10 10 0 0 0 0-20Z"
          fill="currentColor"
        />
        <path
          d="M80 38V2h8l17 23.5V2h8v36h-8L88 14.5V38Z"
          fill="currentColor"
        />
      </svg>
      {sub && (
        <span className="mt-[0.35em] text-[0.42em] font-semibold tracking-[0.32em]">
          INMOBILIARIO
        </span>
      )}
    </span>
  );
}

const NAV = [
  { href: "/#metodo", label: "Método" },
  { href: "/#cobertura", label: "Dónde estamos" },
  { href: "/#equipo", label: "Equipo" },
  { href: "/recursos", label: "Recursos" },
];

/** Barra superior de contacto con la esquina turquesa (como la referencia «Agencia»). */
function TopBar() {
  return (
    <div className="relative bg-ink text-[12px] text-white">
      <div className="mx-auto flex h-10 max-w-6xl items-center gap-6 px-5 md:px-8">
        <TrackedA
          ubicacion="topbar"
          href={waLink()}
          target="_blank"
          rel="noopener"
          className="link-u"
        >
          WhatsApp 11 6191-3831
        </TrackedA>
        <a
          href={SITE.instagram}
          target="_blank"
          rel="noopener"
          className="link-u hidden sm:inline"
        >
          @adn.inmobiliario.consultora
        </a>
        <span className="hidden md:inline">
          Presencial en CABA y GBA · online en todo el país
        </span>
      </div>
      <span
        aria-hidden
        className="absolute inset-y-0 right-0 hidden w-[22%] bg-turq md:block"
        style={{ clipPath: "polygon(12% 0,100% 0,100% 100%,0 100%)" }}
      />
    </div>
  );
}

/**
 * El menú queda fijo arriba mientras se baja; la barra de contacto se va con el scroll.
 * Va como fragmento (sin un div que lo envuelva) para que `sticky` valga en toda la página.
 */
export function SiteHeader() {
  return (
    <>
      <TopBar />
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 text-ink backdrop-blur">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-6 px-5 md:h-20 md:px-8">
          <Link
            href="/"
            className="text-[22px] text-navy"
            aria-label="ADN Inmobiliario, inicio"
          >
            <Logo sub={false} />
          </Link>
          <nav
            aria-label="Principal"
            className="hidden items-center gap-8 text-[14px] font-medium lg:flex"
          >
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="link-u text-muted transition-colors duration-200 hover:text-ink"
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="hidden lg:block">
            <TrackedLink
              href="/diagnostico"
              ubicacion="header"
              className="btn btn-primary min-h-[44px] px-5 text-[14px]"
            >
              Pedí tu diagnóstico
            </TrackedLink>
          </div>
          <details className="relative lg:hidden">
            <summary
              className="flex h-11 w-11 items-center justify-center"
              aria-label="Abrir menú"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
                <path
                  d="M3 7h18M3 12h18M9 17h12"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            </summary>
            <div className="absolute right-0 top-13 w-64 origin-top-right rounded-[18px] border border-line bg-white p-2 text-ink shadow-[0_18px_40px_-12px_rgb(0_0_0/0.35)]">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="block rounded-[12px] px-4 py-3 text-[16px] font-medium hover:bg-paper"
                >
                  {n.label}
                </Link>
              ))}
              <TrackedLink
                href="/diagnostico"
                ubicacion="menu_movil"
                className="btn btn-primary mt-1 w-full"
              >
                Pedí tu diagnóstico
              </TrackedLink>
            </div>
          </details>
        </div>
      </header>
    </>
  );
}

export function WhatsAppFloat() {
  return (
    <>
      <FaqFloat />
      <TrackedA
        ubicacion="flotante"
        href={waLink()}
        target="_blank"
        rel="noopener"
        aria-label="Escribinos por WhatsApp"
        className="globo fixed right-4 bottom-24 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#1f8f4e] text-white shadow-[0_10px_24px_-8px_rgb(0_0_0/0.45)] transition-transform duration-200 ease-[var(--ease-out)] active:scale-95 md:bottom-6"
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          aria-hidden
          fill="currentColor"
        >
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
        </svg>
      </TrackedA>
    </>
  );
}

function Rotulo({ children }: { children: ReactNode }) {
  return <p className="text-[14px] font-semibold text-white">{children}</p>;
}

export function SiteFooter() {
  return (
    <footer className="on-ink bg-ink text-white">
      <div className="mx-auto max-w-6xl px-5 pt-20 pb-28 md:px-8 md:pb-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_0.6fr]">
          <div>
            <h2 className="font-display text-[2rem] md:text-[2.4rem]">
              ¿Cuál es el <span className="text-turq">ADN</span> de tu
              inmobiliaria?
            </h2>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-mist">
              Consultoría, capacitación, mentoring y coaching para dueños,
              brokers y agentes. Presencial en CABA y GBA, online en todo el
              país.
            </p>
            <TrackedLink
              href="/diagnostico"
              ubicacion="footer"
              className="btn btn-sky mt-7"
            >
              Quiero mi diagnóstico{" "}
              <span className="arrow" aria-hidden>
                ⟶
              </span>
            </TrackedLink>
          </div>
          <nav aria-label="Pie" className="flex flex-col gap-3 text-[14px]">
            {[
              ...NAV,
              { href: "/diagnostico", label: "Diagnóstico" },
              { href: "/privacidad", label: "Privacidad" },
            ].map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="link-u self-start text-white/85 hover:text-white"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-16 grid gap-10 border-t border-ink-3 pt-10 text-[14px] sm:grid-cols-2 md:grid-cols-4">
          <div>
            <Rotulo>WhatsApp</Rotulo>
            <div className="mt-2 space-y-1">
              <TrackedA
                ubicacion="footer_gonzalo"
                href={waLink(msgSocio("Gonzalo"), "5491161913831")}
                target="_blank"
                rel="noopener"
                className="link-u block w-fit font-semibold"
              >
                Gonzalo · 11 6191-3831
              </TrackedA>
              <TrackedA
                ubicacion="footer_roberto"
                href={waLink(msgSocio("Roberto"), "5491136830740")}
                target="_blank"
                rel="noopener"
                className="link-u block w-fit font-semibold"
              >
                Roberto · 11 3683-0740
              </TrackedA>
              <TrackedA ubicacion="footer_maria" href={waLink(msgSocio("María"), "5491157273640")} target="_blank" rel="noopener" className="link-u block w-fit font-semibold">
                María · 11 5727-3640
              </TrackedA>
            </div>
          </div>
          <div>
            <Rotulo>Email</Rotulo>
            <p className="mt-2 font-semibold">
              {SITE.email ? (
                <a href={`mailto:${SITE.email}`} className="link-u">
                  {SITE.email}
                </a>
              ) : null}
            </p>
            <div className="mt-5">
              <Rotulo>Seguinos</Rotulo>
            </div>
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noopener"
              className="link-u mt-2 inline-block font-semibold"
            >
              @adn.inmobiliario.consultora
            </a>
          </div>
          <div>
            <Rotulo>Dónde</Rotulo>
            <p className="mt-2 font-semibold">{SITE.ciudadBase}</p>
            <p className="mt-1 text-mist">Online en todo el país</p>
          </div>
          <div>
            <Rotulo>Una idea por semana</Rotulo>
            <p className="mt-2 text-[13px] text-mist">
              Un caso de oficina y qué haríamos.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 text-[12px] text-mist md:flex-row md:justify-between">
          <p>© 2026 ADN Inmobiliario. Todos los derechos reservados.</p>
          <p>{SITE.lema}</p>
        </div>
      </div>
    </footer>
  );
}
