"use client";

import { useActionState } from "react";
import { entrar } from "@/app/admin/acciones";
import { botonFuerte, campo } from "./ui";

export function FormEntrar() {
  const [r, accion, espera] = useActionState(entrar, null);
  return (
    <form action={accion} className="mt-5">
      <label htmlFor="clave" className="mb-1.5 block text-[14px] font-semibold">Clave</label>
      <input id="clave" name="clave" type="password" required autoFocus autoComplete="current-password" aria-describedby="error" className={campo} />
      <p id="error" role="alert" className="min-h-7 pt-1.5 text-[14px] text-flag">{r && !r.ok ? r.msg : ""}</p>
      <button disabled={espera} className={`${botonFuerte} mt-1 min-h-12 w-full`}>{espera ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}
