import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { FormEntrar } from "@/components/admin/entrar";
import { Logo } from "@/components/logo";
import { hayClave, panelAbierto } from "@/lib/admin/auth";
import { leer } from "@/lib/db";

export const metadata: Metadata = { title: "Entrar al panel", robots: { index: false, follow: false } };

export default function Login() {
  return (
    <Suspense>
      <Formulario />
    </Suspense>
  );
}

async function Formulario() {
  await connection();
  if (panelAbierto()) redirect("/admin");
  // Se avisa acá qué falta: sin esto, el único síntoma es que no se puede entrar o que el panel no carga.
  const problema = !hayClave()
    ? "Falta crear la clave ADMIN_KEY en Vercel y volver a publicar."
    : await leer("SELECT 1").then(() => "", (e: Error) => (console.error("[base]", e.message), "No se pudo conectar con la base de datos."));
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f4f7fa] px-5 py-10">
      <div className="w-full max-w-[380px]">
        <span className="text-[30px] text-navy"><Logo sub={false} /></span>
        <h1 className="font-display mt-8 text-[1.7rem]">Panel de ADN</h1>
        {problema && <p role="alert" className="mt-4 rounded-[10px] border border-[#e6c36a] bg-[#fff8e6] px-4 py-3 text-[14px] leading-relaxed">{problema}</p>}
        <FormEntrar />
      </div>
    </main>
  );
}
