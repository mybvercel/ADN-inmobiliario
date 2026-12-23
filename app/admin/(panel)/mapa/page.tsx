import type { Metadata } from "next";
import { MapaCalor } from "@/components/admin/mapa-calor";
import { Encabezado, Rango } from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";
import { mapa } from "@/lib/admin/metricas";
import { leerRango } from "@/lib/admin/nombres";
import { getRecursos } from "@/lib/contenido";

export const metadata: Metadata = { title: "Mapa de calor" };

export default async function Mapa({ searchParams }: PageProps<"/admin/mapa">) {
  await exigirAdmin();
  const sp = await searchParams;
  const dias = leerRango(sp.dias);
  const paginas = [
    { r: "/", t: "Inicio" }, { r: "/diagnostico", t: "Diagnóstico" }, { r: "/recursos", t: "Recursos" },
    ...(await getRecursos()).map((r) => ({ r: `/recursos/${r.slug}`, t: r.titulo })),
  ];
  const ruta = paginas.find((p) => p.r === sp.ruta)?.r ?? "/";
  const dispositivo = sp.en === "computadora" ? "computadora" : "celular";
  const datos = await mapa(ruta, dispositivo, dias);
  return (
    <>
      <Encabezado titulo="Mapa de calor"><Rango dias={dias} base="/admin/mapa" extra={{ ruta, en: dispositivo }} /></Encabezado>
      <MapaCalor key={`${ruta}-${dispositivo}`} {...datos} paginas={paginas} ruta={ruta} dispositivo={dispositivo} dias={dias} />
    </>
  );
}
