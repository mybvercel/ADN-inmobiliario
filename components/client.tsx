"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentProps } from "react";
import { track } from "@/lib/track";

/** Activa los [data-reveal] cuando entran en pantalla. Una sola instancia por página. */
export function RevealObserver() {
  const pathname = usePathname();

  // Aparición al hacer scroll. Los bloques ya vienen marcados con data-reveal="" desde el HTML
  // (el escalonado sale del CSS); acá solo se cambia el estado, y recién cuando la página terminó de cargar.
  useEffect(() => {
    let pendientes: HTMLElement[] = [];
    let raf = 0;
    let cancelado = false;
    const mostrar = (el: HTMLElement) => {
      el.dataset.reveal = "in";
      const i = Number(getComputedStyle(el).getPropertyValue("--i")) || 0;
      // Al terminar la entrada pasa a "done": desde ahí el hover responde sin demora.
      window.setTimeout(() => (el.dataset.reveal = "done"), 800 + i * 90);
    };
    // Muestra lo que ya entró en pantalla o quedó arriba (también si se bajó muy rápido o se saltó con un ancla).
    const revisar = () => {
      raf = 0;
      const limite = window.innerHeight * 0.92;
      pendientes = pendientes.filter((el) => {
        if (el.getBoundingClientRect().top < limite) {
          mostrar(el);
          return false;
        }
        return true;
      });
      if (!pendientes.length) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(revisar);
    };
    const iniciar = () => {
      if (cancelado) return;
      pendientes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal='']"));
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      revisar();
    };
    const arrancar = () => window.requestAnimationFrame(() => window.setTimeout(iniciar, 60));
    if (document.readyState === "complete") arrancar();
    else window.addEventListener("load", arrancar, { once: true });
    return () => {
      cancelado = true;
      window.removeEventListener("load", arrancar);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // Menú con sombra al bajar y barra de progreso de lectura.
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const leer = () => {
      raf = 0;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--progreso", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
      if (window.scrollY > 8) root.dataset.scrolled = "";
      else delete root.dataset.scrolled;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(leer);
    };
    leer();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}

/** Link que registra el clic como evento de CTA. */
export function TrackedLink({ evento = "cta_click", ubicacion, ...props }: ComponentProps<typeof Link> & { evento?: string; ubicacion: string }) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track(evento, { ubicacion, destino: String(props.href) });
        props.onClick?.(e);
      }}
    />
  );
}

export function TrackedA({ evento = "whatsapp_click", ubicacion, ...props }: ComponentProps<"a"> & { evento?: string; ubicacion: string }) {
  return (
    <a
      {...props}
      onClick={(e) => {
        track(evento, { ubicacion });
        props.onClick?.(e);
      }}
    />
  );
}

/** Barra fija en móvil con el CTA principal. Aparece después del hero y se esconde cerca del pie. */
export function StickyCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const nearEnd = window.innerHeight + y > document.body.scrollHeight - 520;
      setShow(y > window.innerHeight * 0.7 && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      aria-hidden={!show}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-3 bg-ink/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden on-ink"
      style={{
        transform: show ? "translateY(0)" : "translateY(110%)",
        transition: "transform 280ms var(--ease-out)",
      }}
    >
      <TrackedLink href="/diagnostico" ubicacion="sticky_movil" tabIndex={show ? 0 : -1} className="btn btn-primary w-full">
        Quiero mi diagnóstico <span className="arrow" aria-hidden>⟶</span>
      </TrackedLink>
    </div>
  );
}
