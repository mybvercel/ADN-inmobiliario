import { exigirAdmin } from "@/lib/admin/auth";
import { contactos } from "@/lib/admin/metricas";
import { ESTADO, TIPO, fecha } from "@/lib/admin/nombres";

/** Las celdas que empiezan con = + - @ se escapan: Excel las ejecutaría como fórmula. */
const celda = (v: unknown) => {
  const t = String(v ?? "").replace(/\r?\n/g, " | ");
  return `"${(/^[=+\-@\t]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  await exigirAdmin();
  const p = new URL(req.url).searchParams;
  const lista = await contactos({ q: p.get("q") ?? "", tipo: p.get("tipo") ?? "", estado: p.get("estado") ?? "" }, 20000);
  const filas = [
    ["Fecha", "Origen", "Estado", "Nombre", "Inmobiliaria", "Mail", "WhatsApp", "Equipo", "Puntaje", "Reunión pedida", "Recurso", "Respuestas", "Notas"],
    ...lista.map((c) => [fecha(c.creado), TIPO[c.tipo] ?? c.tipo, ESTADO[c.estado] ?? c.estado, c.nombre, c.inmobiliaria, c.email, c.whatsapp, c.equipo, c.puntaje, c.turno?.replace("T", " "), c.recurso, c.desafio, c.notas]),
  ];
  // BOM y punto y coma: así Excel en español lo abre con acentos y en columnas.
  return new Response(`\uFEFF${filas.map((f) => f.map(celda).join(";")).join("\r\n")}`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="contactos-adn.csv"', "Cache-Control": "no-store" },
  });
}
