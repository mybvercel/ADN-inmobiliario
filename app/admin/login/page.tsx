import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { FormEntrar } from "@/components/admin/entrar";
import { Logo } from "@/components/logo";
import { panelAbierto } from "@/lib/admin/auth";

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
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f4f7fa] px-5 py-10">
      <div className="w-full max-w-[380px]">
        <span className="text-[30px] text-navy"><Logo sub={false} /></span>
        <h1 className="font-display mt-8 text-[1.7rem]">Panel de ADN</h1>
        <FormEntrar />
      </div>
    </main>
  );
}
