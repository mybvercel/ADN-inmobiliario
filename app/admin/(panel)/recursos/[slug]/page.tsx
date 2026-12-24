import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorRecurso } from "@/components/admin/editor-recurso";
import { Encabezado } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";
import { bloquesATexto } from "@/lib/admin/formato";
import type { FilaRecurso } from "@/lib/contenido";
import { leer } from "@/lib/db";
import { getRecurso, type Recurso } from "@/lib/recursos";

export const metadata: Metadata = { title: "Editar recurso" };

export default async function Editar({ params, searchParams }: PageProps<"/admin/recursos/[slug]">) {
  await exigirAdmin();
  const { slug } = await params;
  const nuevo = slug === "nuevo";
  const [f] = nuevo ? [] : await leer<FilaRecurso>("SELECT * FROM recursos WHERE slug = ?", [slug]);
  const original = nuevo ? undefined : getRecurso(slug);
  const r: Recurso | undefined = f ? (JSON.parse(f.datos) as Recurso) : original;
  if (!nuevo && (!r || f?.estado === "eliminado")) notFound();
  return (
    <>
      <Link href="/admin/recursos" className="mb-3 inline-block text-[14px] font-semibold text-sky-deep hover:underline">← Recursos</Link>
      <Encabezado titulo={nuevo ? "Recurso nuevo" : "Editar recurso"} />
      <EditorRecurso
        slug={nuevo ? null : slug}
        publicado={!nuevo && f?.estado !== "borrador"}
        propio={Boolean(f)}
        original={Boolean(original)}
        recien={(await searchParams).creado === "1"}
        inicial={{
          titulo: r?.titulo ?? "", bajada: r?.bajada ?? "", tema: r?.tema ?? "Captación", formato: r?.formato ?? "Artículo", autor: r?.autor ?? "Equipo ADN",
          cuerpo: r ? bloquesATexto(r.cuerpo) : "", incluye: r?.descargable?.que_incluye.join("\n") ?? "", enlace: r?.enlace ?? "",
        }}
      />
    </>
  );
}
