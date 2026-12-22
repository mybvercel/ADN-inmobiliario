"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { track } from "@/lib/track";
import { TrackedLink } from "./client";

const PERFILES = [
  {
    id: "duenos",
    tab: "Dueños de inmobiliaria",
    titular: "Tu oficina factura, pero todo pasa por vos.",
    escena: "Tasás vos, captás vos, resolvés los reclamos vos. Si te tomás dos semanas, la oficina se frena.",
    trabajamos: [
      "Procesos escritos desde el prelisting hasta el cierre",
      "Manual de procedimientos para que el negocio no dependa de una persona",
      "Roles claros y quién responde por cada operación",
      "Planificación anual que baja a la semana",
      "Procesos de sucesión, si los estás pensando",
    ],
    formato: "Consultoría + coaching ejecutivo 1 a 1. In-company si tenés equipo.",
  },
  {
    id: "brokers",
    tab: "Brokers y líderes",
    titular: "Tenés agentes. Todavía no tenés un equipo.",
    escena: "Entra un agente nuevo, dura cuatro meses y se va. La reunión semanal es un repaso de cartera que nadie espera.",
    trabajamos: [
      "Gestión de equipos y reuniones semanales que sirven",
      "Devoluciones difíciles sin romper el vínculo",
      "Plan de los primeros 90 días para cada agente nuevo",
      "Productividad: objetivos que bajan a conductas medibles",
      "Liderazgo comercial y cultura de oficina",
    ],
    formato: "Mentoring + capacitación grupal para tu equipo, presencial u online.",
  },
  {
    id: "agentes",
    tab: "Agentes",
    titular: "Captás, pero sin exclusividad y sin seguimiento.",
    escena: "Tenés propiedades publicadas a precio del propietario y una lista de consultas en WhatsApp que no volviste a mirar.",
    trabajamos: [
      "Venta consultiva: preguntar antes de ofrecer",
      "Cómo preparar y conducir la reunión de prelisting",
      "La conversación de precio con el propietario",
      "Seguimiento de consultas con criterio, no de memoria",
      "Cómo organizar tu semana según la etapa en la que estás",
    ],
    formato: "Programa grupal online o acompañamiento individual.",
  },
] as const;

export function AudienceTabs() {
  const [activo, setActivo] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [ind, setInd] = useState({ x: 0, w: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const el = tabs.current[activo];
      if (el) setInd({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activo]);

  function elegir(i: number) {
    setActivo(i);
    track("perfil_tab", { perfil: PERFILES[i].id });
  }

  function onKey(e: KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (activo + (e.key === "ArrowRight" ? 1 : PERFILES.length - 1)) % PERFILES.length;
    elegir(n);
    tabs.current[n]?.focus();
  }

  const p = PERFILES[activo];

  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:flex md:justify-center md:px-0">
        <div role="tablist" aria-label="Elegí tu perfil" onKeyDown={onKey} className="relative inline-flex min-w-max border border-ink">
          <span
            aria-hidden
            className="absolute top-0 bottom-0 left-0 bg-ink transition-[transform,width] duration-300 ease-[var(--ease-out)]"
            style={{ transform: `translateX(${ind.x}px)`, width: ind.w }}
          />
          {PERFILES.map((perfil, i) => (
            <button
              key={perfil.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`tab-${perfil.id}`}
              aria-selected={activo === i}
              aria-controls={`panel-${perfil.id}`}
              tabIndex={activo === i ? 0 : -1}
              onClick={() => elegir(i)}
              className={`relative z-10 px-6 py-3 text-[15px] font-semibold transition-colors duration-300 ease-[var(--ease-out)] ${activo === i ? "text-white" : "text-muted hover:text-ink"}`}
            >
              {perfil.tab}
            </button>
          ))}
        </div>
      </div>

      <div
        key={p.id}
        role="tabpanel"
        id={`panel-${p.id}`}
        aria-labelledby={`tab-${p.id}`}
        className="mt-10 grid gap-10 animate-[rise_420ms_var(--ease-out)_both] md:grid-cols-[1.1fr_1fr] md:gap-16"
      >
        <div>
          <h3 className="font-display text-[1.7rem] md:text-[2.2rem]">{p.titular}</h3>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">{p.escena}</p>
          <p className="mt-8 border-l-2 border-sky pl-4 text-[14px] leading-relaxed">
            <span className="font-semibold">Formato: </span>
            {p.formato}
          </p>
          <TrackedLink href="/diagnostico" ubicacion={`perfil_${p.id}`} className="btn btn-primary mt-8">
            Quiero mi diagnóstico <span className="arrow" aria-hidden>⟶</span>
          </TrackedLink>
        </div>
        <div>
          <p className="text-[17px] font-bold">Qué trabajamos</p>
          <ol className="mt-4 divide-y divide-line border-y border-line">
            {p.trabajamos.map((t, i) => (
              <li key={t} className="flex gap-4 py-4 text-[15px] leading-snug">
                <span className="w-6 shrink-0 font-display text-sky-deep tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {t}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
