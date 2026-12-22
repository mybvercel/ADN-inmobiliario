import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listarLeads } from "@/lib/db";

export const metadata: Metadata = { title: "Leads", robots: { index: false, follow: false } };

// Panel mínimo del prototipo: /admin/leads?key=TU_CLAVE (definir ADMIN_KEY en .env.local)
export default function LeadsPage(props: PageProps<"/admin/leads">) {
  return (
    <Suspense fallback={<main className="px-6 py-12">Cargando…</main>}>
      <Leads {...props} />
    </Suspense>
  );
}

async function Leads({ searchParams }: PageProps<"/admin/leads">) {
  await connection();
  const { key } = await searchParams;
  const clave = process.env.ADMIN_KEY;

  if (!clave || key !== clave) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24">
        <h1 className="font-serif text-3xl">Acceso restringido</h1>
        <p className="mt-3 text-muted">Definí ADMIN_KEY en .env.local y entrá con /admin/leads?key=…</p>
      </main>
    );
  }

  const leads = listarLeads();
  const cols = ["id", "creado", "tipo", "nombre", "inmobiliaria", "email", "whatsapp", "rol", "equipo", "recurso", "puntaje", "desafio", "origen"] as const;

  return (
    <main className="px-6 py-12">
      <h1 className="font-serif text-3xl">Leads ({leads.length})</h1>
      <div className="mt-6 overflow-x-auto rounded-sm bg-white shadow-[inset_0_0_0_1px_var(--color-line)]">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-paper">
            <tr>{cols.map((c) => <th key={c} className="px-3 py-2 font-semibold">{c}</th>)}</tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id} className="border-t border-line">
                {cols.map((c) => <td key={c} className="px-3 py-2 align-top whitespace-nowrap">{String((l as Record<string, unknown>)[c] ?? "")}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
