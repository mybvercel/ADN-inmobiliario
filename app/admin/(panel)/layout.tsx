import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Menu } from "@/components/admin/marco";
import { exigirAdmin } from "@/lib/admin/auth";
import { sinAtender } from "@/lib/admin/metricas";
import { modoBase } from "@/lib/db";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel ADN" }, robots: { index: false, follow: false } };

export default function LayoutPanel({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#f4f7fa]" />}>
      <Marco>{children}</Marco>
    </Suspense>
  );
}

async function Marco({ children }: { children: ReactNode }) {
  await exigirAdmin();
  const nuevos = await sinAtender();
  return (
    <div className="min-h-dvh bg-[#f4f7fa] text-ink lg:flex">
      <Menu nuevos={nuevos} />
      <main className="mx-auto w-full max-w-[1240px] min-w-0 flex-1 px-5 py-7 md:px-8 md:py-9">
        {modoBase() === "temporal" && (
          <p className="mb-6 rounded-[10px] border border-[#e6c36a] bg-[#fff8e6] px-4 py-3 text-[14px] leading-relaxed">
            <strong className="font-semibold">Modo demo.</strong> Los datos y cambios se guardan por un rato y después se borran solos. Para que queden, falta conectar la base de datos en la nube.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
