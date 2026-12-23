"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { EVENTO_ADN } from "@/lib/track";
import { zonasDe } from "@/lib/zonas";

type Ev = Record<string, string | number | undefined>;

/**
 * Medición propia, sin cookies ni servicios de terceros. Guarda visitas, clics, profundidad de lectura
 * y tiempo. Nunca lee lo que se escribe en los formularios.
 */
export function Medidor() {
  const ruta = usePathname();

  useEffect(() => {
    const fuera = ruta.startsWith("/admin") || ruta.startsWith("/propuestas");
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (fuera || window.self !== window.top || nav.globalPrivacyControl || nav.doNotTrack === "1") return;

    let sesion = "";
    try {
      sesion = sessionStorage.getItem("adn_s") || "";
      if (!sesion) {
        sesion = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
        sessionStorage.setItem("adn_s", sesion);
      }
    } catch {
      sesion = Math.random().toString(36).slice(2, 14);
    }

    const cola: Ev[] = [];
    let reloj = 0;
    let visibleDesde = document.hidden ? 0 : performance.now();
    let segundos = 0;
    let fondo = 0;

    const mandar = () => {
      window.clearTimeout(reloj);
      reloj = 0;
      if (!cola.length) return;
      const cuerpo = JSON.stringify({ s: sesion, r: ruta, w: window.innerWidth, ev: cola.splice(0, 40) });
      if (!navigator.sendBeacon?.("/api/eventos", cuerpo)) fetch("/api/eventos", { method: "POST", body: cuerpo, keepalive: true }).catch(() => {});
    };
    const sumar = (e: Ev, ya = false) => {
      cola.push(e);
      if (ya || cola.length >= 25) mandar();
      else if (!reloj) reloj = window.setTimeout(mandar, 5000);
    };

    let ref = "";
    try {
      const u = document.referrer ? new URL(document.referrer) : null;
      if (u && u.host !== location.host) ref = u.hostname;
    } catch {}
    sumar({ t: "vista", ref, utm: new URLSearchParams(location.search).get("utm_source") ?? "" }, true);

    const leerFondo = () => {
      const alto = document.documentElement.scrollHeight;
      if (alto) fondo = Math.max(fondo, Math.min(1, (window.scrollY + window.innerHeight) / alto));
    };
    const inicioFondo = window.setTimeout(leerFondo, 800);

    const alTocar = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el?.closest) return;
      const accion = el.closest<HTMLElement>("a, button, summary");
      const nombre = accion ? (accion.getAttribute("aria-label") || accion.innerText || "").replace(/\s+/g, " ").replace(/[⟶→]/g, "").trim().slice(0, 48) : "";
      const zona = zonasDe(document).find((z) => z.el.contains(el));
      if (!zona) return nombre ? sumar({ t: "clic", n: nombre }) : undefined;
      const c = zona.el.getBoundingClientRect();
      sumar({ t: "clic", n: nombre, z: zona.clave, x: +((e.clientX - c.left) / c.width).toFixed(4), y: +((e.clientY - c.top) / c.height).toFixed(4) });
    };

    const alEvento = (e: Event) => {
      const { evento, params } = (e as CustomEvent<{ evento: string; params: Record<string, unknown> }>).detail;
      const d = params.paso ?? params.ubicacion ?? params.recurso ?? params.puntaje ?? "";
      sumar({ t: "accion", n: evento, d: String(d) });
    };

    const cerrar = () => {
      const leia = visibleDesde > 0;
      if (leia) segundos += (performance.now() - visibleDesde) / 1000;
      visibleDesde = 0;
      if (leia && segundos > 0.5) cola.push({ t: "lectura", v: Math.round(segundos), y: +fondo.toFixed(3) });
      mandar();
    };
    const alCambiarVista = () => {
      if (document.hidden) cerrar();
      else visibleDesde = performance.now();
    };

    window.addEventListener("scroll", leerFondo, { passive: true });
    document.addEventListener("click", alTocar, true);
    document.addEventListener("visibilitychange", alCambiarVista);
    window.addEventListener("pagehide", cerrar);
    window.addEventListener(EVENTO_ADN, alEvento);
    return () => {
      window.clearTimeout(inicioFondo);
      window.removeEventListener("scroll", leerFondo);
      document.removeEventListener("click", alTocar, true);
      document.removeEventListener("visibilitychange", alCambiarVista);
      window.removeEventListener("pagehide", cerrar);
      window.removeEventListener(EVENTO_ADN, alEvento);
      cerrar();
    };
  }, [ruta]);

  return null;
}
