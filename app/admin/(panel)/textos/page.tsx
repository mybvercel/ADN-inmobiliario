import type { Metadata } from "next";
import { EditorTextos } from "@/components/admin/editor-textos";
import { Encabezado } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";
import { hace } from "@/lib/admin/nombres";
import { leer } from "@/lib/db";
import { CAMPOS, GRUPOS, TEXTOS_ORIGINALES } from "@/lib/textos";

export const metadata: Metadata = { title: "Textos" };

export default async function Textos({ searchParams }: PageProps<"/admin/textos">) {
  await exigirAdmin();
  const pedido = (await searchParams).seccion;
  const grupo = GRUPOS.find((g) => g.id === pedido) ?? GRUPOS[0];
  const [filas, historial] = await Promise.all([
    leer<{ clave: string; valor: string }>("SELECT clave, valor FROM textos"),
    leer<{ id: number; creado: string; clave: string; antes: string; despues: string }>("SELECT * FROM textos_historial ORDER BY id DESC LIMIT 25"),
  ]);
  const valores = { ...TEXTOS_ORIGINALES, ...Object.fromEntries(filas.map((f) => [f.clave, f.valor])) };
  const cambiados = new Set(filas.map((f) => CAMPOS.get(f.clave)?.grupo.id));
  return (
    <>
      <Encabezado titulo="Textos de la web" />
      <EditorTextos
        key={grupo.id}
        grupo={grupo}
        valores={Object.fromEntries(grupo.campos.map((c) => [c.clave, valores[c.clave]]))}
        secciones={GRUPOS.map((g) => ({ id: g.id, nombre: g.nombre, cambiada: cambiados.has(g.id) }))}
        historial={historial.flatMap((h) => {
          const c = CAMPOS.get(h.clave);
          return c ? [{ id: h.id, cuando: hace(h.creado), donde: `${c.grupo.nombre} · ${c.nombre}`, antes: h.antes, despues: h.despues }] : [];
        })}
      />
    </>
  );
}
