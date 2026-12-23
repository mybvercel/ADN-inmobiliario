"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { foto } from "@/lib/fotos";

const ESCENAS = [
  { foto: "1763621605783-307c1743e308", a: "Más captaciones en exclusiva.", b: "Entrenamos a tu equipo en prelisting, tasación y argumentos para que el propietario firme la exclusiva." },
  { foto: "1757924461488-ef9ad0670978", a: "Conversaciones de precio a tiempo.", b: "Un seguimiento con datos para corregir el precio antes de que la propiedad se queme en los portales." },
  { foto: "1573164574511-73c773193279", a: "Entrenamos a tu agente nuevo para que venda.", b: "Inducción, objetivos claros y acompañamiento desde el primer día, para que se quede y crezca." },
  { foto: "1782406747386-f81bb4fa4cb2", a: "Que la oficina funcione cuando no estés.", b: "Procesos, indicadores y líderes que deciden sin esperar tu respuesta." },
];

const DURACION = 15000; // cada escena queda abierta 15 s

/**
 * Cuatro fotos con puntas redondeadas, pegadas. Una se abre en rectángulo y muestra la escena;
 * cada 15 s pasa a la siguiente sola. Con el mouse encima se frena; si el visitante toca una, manda él
 * y ya no se pasa sola.
 */
export function EscenasGaleria() {
  const [activa, setActiva] = useState(0);
  const [hover, setHover] = useState(false);
  const [tocado, setTocado] = useState(false);
  const pausada = hover || tocado;

  useEffect(() => {
    if (pausada) return;
    const t = setTimeout(() => setActiva((a) => (a + 1) % ESCENAS.length), DURACION);
    return () => clearTimeout(t);
  }, [activa, pausada]);

  return (
    <div
      className="escenas flex h-[520px] flex-col gap-3 md:h-[clamp(280px,calc(100svh-370px),440px)] md:flex-row"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
    >
      {ESCENAS.map((e, i) => {
        const on = i === activa;
        return (
          <button
            key={e.foto}
            type="button"
            aria-expanded={on}
            aria-label={`${e.a} ${e.b}`}
            onPointerEnter={(ev) => ev.pointerType === "mouse" && setActiva(i)}
            onFocus={() => setActiva(i)}
            onClick={() => {
              setActiva(i);
              setTocado(true);
            }}
            data-on={on}
            className="escena group relative min-h-0 min-w-0 overflow-hidden rounded-[28px] text-left outline-offset-4"
          >
            <img src={foto(e.foto, 1100)} alt="" className="escena-img absolute inset-0 h-full w-full object-cover" />
            <span aria-hidden className="escena-velo absolute inset-0" />

            {/* Texto de la escena: entra cuando la foto se abre */}
            <span className="escena-texto absolute right-6 bottom-7 left-6 block text-white md:right-8 md:left-8">
              <span className="font-display block text-[1.35rem] leading-tight md:text-[1.6rem]">{e.a}</span>
              <span className="mt-1.5 block text-[15px] leading-snug text-white/85 md:text-[16px]">{e.b}</span>
            </span>

            {/* Barra de tiempo de la foto abierta */}
            {on && !tocado && (
              <span aria-hidden className="absolute right-6 bottom-3 left-6 h-[3px] overflow-hidden rounded-full bg-white/25 md:right-8 md:left-8">
                <span key={`${activa}-${pausada}`} className="escena-barra block h-full origin-left rounded-full bg-turq" style={{ animationDuration: `${DURACION}ms`, animationPlayState: pausada ? "paused" : "running" }} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
