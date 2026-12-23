"use client";

import { botonFuerte } from "@/components/admin/ui";

export default function ErrorPanel({ reset }: { reset: () => void }) {
  return (
    <div className="rounded-[14px] border border-line bg-white p-8">
      <h1 className="font-display text-[1.5rem]">No pudimos cargar esta pantalla</h1>
      <p className="mt-2 max-w-[56ch] text-[15px] text-muted">Puede ser un corte momentáneo de la base de datos. Lo que ya estaba guardado no se perdió.</p>
      <button onClick={reset} className={`${botonFuerte} mt-5`}>Probar de nuevo</button>
    </div>
  );
}
