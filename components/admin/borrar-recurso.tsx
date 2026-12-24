"use client";

import { useState } from "react";
import { borrarRecurso } from "@/app/admin/acciones";
import { boton, botonSuave } from "./ui";

/** Pide confirmación en el lugar antes de sacar un recurso. Los que vinieron con la web se pueden restaurar. */
export function BorrarRecurso({ slug, original }: { slug: string; original: boolean }) {
  const [seguro, setSeguro] = useState(false);
  if (!seguro) {
    return <button type="button" onClick={() => setSeguro(true)} className={`${botonSuave} text-flag`}>Eliminar</button>;
  }
  return (
    <form action={borrarRecurso.bind(null, slug)} className="flex flex-wrap items-center gap-2">
      <span className="w-full text-[13px] whitespace-normal">{original ? "¿Eliminar? Después lo podés restaurar." : "¿Eliminar? No se puede recuperar."}</span>
      <button className={`${boton} bg-flag text-white`}>Sí, eliminar</button>
      <button type="button" onClick={() => setSeguro(false)} className={botonSuave}>Cancelar</button>
    </form>
  );
}
