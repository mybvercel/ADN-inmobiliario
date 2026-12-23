import { guardarLead, type LeadTipo } from "@/lib/db";

const TIPOS: LeadTipo[] = ["diagnostico", "reunion", "recurso", "autodiagnostico", "newsletter"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function txt(v: unknown, max = 300) {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Formato inválido" }, { status: 400 });
  }

  // Campo trampa para bots: si viene lleno, respondemos ok sin guardar.
  if (txt(body.empresa_web)) return Response.json({ ok: true });

  const tipo = body.tipo as LeadTipo;
  const email = txt(body.email, 160)?.toLowerCase();
  if (!TIPOS.includes(tipo)) return Response.json({ ok: false, error: "Tipo inválido" }, { status: 400 });
  const whatsapp = txt(body.whatsapp, 40);
  // El diagnóstico y el pedido de reunión se pueden dejar solo con WhatsApp; el resto de los formularios piden email.
  const soloWhatsapp = (tipo === "diagnostico" || tipo === "reunion") && !email && (whatsapp?.replace(/\D/g, "").length ?? 0) >= 8;
  if (!soloWhatsapp && (!email || !EMAIL.test(email))) {
    return Response.json({ ok: false, error: "Revisá el email: parece incompleto." }, { status: 422 });
  }

  const puntaje = typeof body.puntaje === "number" && Number.isFinite(body.puntaje) ? Math.round(body.puntaje) : undefined;

  const turno = txt(body.turno, 16);
  let id: number;
  try {
    id = await guardarLead({
    tipo,
    email: email ?? "",
    nombre: txt(body.nombre, 120),
    inmobiliaria: txt(body.inmobiliaria, 120),
    whatsapp,
    rol: txt(body.rol, 60),
    ciudad: txt(body.ciudad, 80),
    equipo: txt(body.equipo, 40),
    desafio: txt(body.desafio, 1200),
    recurso: txt(body.recurso, 120),
    origen: txt(body.origen, 200),
    puntaje,
    turno: turno && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(turno) ? turno : undefined,
    });
  } catch (e) {
    console.error("[leads]", (e as Error).message);
    return Response.json({ ok: false, error: "No pudimos guardar tus datos. Escribinos por WhatsApp." }, { status: 500 });
  }

  // Próximo paso real: enviar el recurso por email (Resend/Brevo) y avisar al equipo.
  return Response.json({ ok: true, id });
}
