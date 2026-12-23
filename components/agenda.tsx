"use client";

import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { track } from "@/lib/track";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const DIAS_LARGOS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
/** Horarios de muestra: se reemplazan por la disponibilidad real del calendario de ADN. */
const HORARIOS = ["10:00", "11:30", "13:00", "15:00", "16:30", "18:00"];
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

/**
 * Reserva de la primera reunión, ahí mismo: día → horario → datos → confirmación.
 * Los días hábiles de los próximos 15 días se ven disponibles. El pedido se guarda como contacto
 * y ADN confirma por WhatsApp. Se conecta al calendario real (Calendly, Google Calendar o TidyCal).
 */
export function AgendaMuestra() {
  // La fecha solo se conoce en el navegador: en el servidor el calendario sale sin días disponibles.
  const hoyStr = useSyncExternalStore(
    () => () => {},
    () => new Date().toDateString(),
    () => null,
  );
  const hoy = hoyStr ? new Date(hoyStr) : null;
  const [mesOffset, setMesOffset] = useState(0);
  const [dia, setDia] = useState<Date | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [datos, setDatos] = useState({ nombre: "", inmobiliaria: "", whatsapp: "", empresa_web: "" });
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok">("idle");
  const [error, setError] = useState("");
  const id = useId();

  const base = hoy ?? new Date(2027, 0, 1);
  const mes = new Date(base.getFullYear(), base.getMonth() + mesOffset, 1);
  const inicio = (mes.getDay() + 6) % 7;
  const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const limite = hoy ? new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 15) : null;

  function disponible(d: number) {
    if (!hoy || !limite) return false;
    const f = new Date(mes.getFullYear(), mes.getMonth(), d);
    const dow = f.getDay();
    return f > hoy && f <= limite && dow !== 0 && dow !== 6;
  }

  function elegir(d: number) {
    track("agenda_dia", { dia: `${d}/${mes.getMonth() + 1}` });
    setDia(new Date(mes.getFullYear(), mes.getMonth(), d));
    setHora(null);
  }

  const fechaTexto = dia ? `${DIAS_LARGOS[dia.getDay()]} ${dia.getDate()} de ${MESES[dia.getMonth()].toLowerCase()}` : "";

  async function reservar(e: FormEvent) {
    e.preventDefault();
    if (!datos.nombre.trim()) return setError("Contanos tu nombre.");
    if (datos.whatsapp.replace(/\D/g, "").length < 8) return setError("Dejanos un WhatsApp para confirmarte el turno.");
    setError("");
    setEstado("enviando");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo: "reunion", ...datos, turno: `${dia!.getFullYear()}-${String(dia!.getMonth() + 1).padStart(2, "0")}-${String(dia!.getDate()).padStart(2, "0")}T${hora}`, desafio: `Reunión pedida: ${fechaTexto}, ${hora} h (Argentina)`, origen: window.location.pathname }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "No pudimos guardar el turno. Probá de nuevo.");
      track("reunion_reservada", { dia: fechaTexto, hora: hora ?? "" });
      setEstado("ok");
    } catch (err) {
      setError((err as Error).message);
      setEstado("idle");
    }
  }

  const volver = (texto: string, accion: () => void) => (
    <button type="button" onClick={accion} className="text-[14px] font-semibold text-sky-deep underline underline-offset-4">
      ← {texto}
    </button>
  );

  if (estado === "ok") {
    return (
      <div className="agenda-paso flex h-full min-h-[380px] flex-col items-center justify-center text-center">
        <span aria-hidden className="grid h-16 w-16 place-items-center rounded-full bg-turq text-[28px] text-ink">✓</span>
        <p className="font-display mt-6 text-[1.5rem] leading-tight">¡Listo, {datos.nombre.trim().split(" ")[0]}!</p>
        <p className="mt-2 text-[15px]">
          Pediste tu reunión para el <strong className="font-semibold">{fechaTexto}</strong> a las <strong className="font-semibold">{hora} h</strong>.
        </p>
        <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-muted">Te escribimos por WhatsApp para confirmarla y mandarte el link de la videollamada.</p>
      </div>
    );
  }

  if (dia && hora) {
    return (
      <form key="datos" onSubmit={reservar} noValidate className="agenda-paso relative">
        {volver("Cambiar horario", () => setHora(null))}
        <p className="font-display mt-5 text-[1.35rem] leading-tight">Último paso</p>
        <p className="mt-1 text-[14px] text-muted">
          {fechaTexto.charAt(0).toUpperCase() + fechaTexto.slice(1)} · {hora} h
        </p>
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
          <input name="empresa_web" tabIndex={-1} autoComplete="off" value={datos.empresa_web} onChange={(e) => setDatos({ ...datos, empresa_web: e.target.value })} />
        </div>
        <div className="mt-5 space-y-3">
          {(
            [
              ["nombre", "Tu nombre", "text", "name"],
              ["inmobiliaria", "Inmobiliaria", "text", "organization"],
              ["whatsapp", "WhatsApp", "tel", "tel"],
            ] as const
          ).map(([k, label, type, ac], i) => (
            <div key={k}>
              <label htmlFor={`${id}-${k}`} className="mb-1 block text-[13px] font-semibold">
                {label}
              </label>
              <input
                id={`${id}-${k}`}
                type={type}
                autoComplete={ac}
                autoFocus={i === 0}
                value={datos[k]}
                onChange={(e) => setDatos({ ...datos, [k]: e.target.value })}
                className="w-full rounded-[12px] border border-line bg-white px-4 py-3 text-[16px] transition-[border-color,box-shadow] duration-200 focus:border-ink focus:ring-2 focus:ring-sky/40 focus:outline-none"
              />
            </div>
          ))}
        </div>
        {error && (
          <p role="alert" className="mt-3 text-[14px] font-semibold text-flag">
            {error}
          </p>
        )}
        <button type="submit" disabled={estado === "enviando"} className="btn btn-primary mt-5 w-full disabled:opacity-60">
          {estado === "enviando" ? "Reservando…" : "Confirmar reunión"}
        </button>
      </form>
    );
  }

  if (dia) {
    return (
      <div key="hora" className="agenda-paso">
        {volver("Cambiar día", () => setDia(null))}
        <p className="font-display mt-5 text-[1.35rem] leading-tight">{fechaTexto.charAt(0).toUpperCase() + fechaTexto.slice(1)}</p>
        <p className="mt-1 text-[14px] text-muted">Elegí un horario · Argentina (GMT-3)</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {HORARIOS.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => {
                setHora(h);
                track("agenda_hora", { hora: h });
              }}
              className="rounded-full border border-sky/40 py-3 text-[15px] font-semibold text-sky-deep transition-colors duration-200 hover:border-sky hover:bg-sky hover:text-white"
            >
              {h}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div key="dia" className="agenda-paso">
      <p className="text-center text-[15px] font-semibold">Elegí día y horario</p>
      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMesOffset((m) => Math.max(0, m - 1))}
          disabled={mesOffset === 0}
          aria-label="Mes anterior"
          className="grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-paper disabled:text-line"
        >
          ‹
        </button>
        <p className="text-[14px] font-medium">
          {MESES[mes.getMonth()]} {mes.getFullYear()}
        </p>
        <button
          type="button"
          onClick={() => setMesOffset((m) => Math.min(1, m + 1))}
          disabled={mesOffset === 1}
          aria-label="Mes siguiente"
          className="grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-paper disabled:text-line"
        >
          ›
        </button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center">
        {DIAS.map((d) => (
          <span key={d} className="py-2 text-[13px] font-medium text-muted">
            {d}
          </span>
        ))}
        {Array.from({ length: inicio }).map((_, i) => (
          <span key={`v${i}`} />
        ))}
        {Array.from({ length: diasMes }).map((_, i) => {
          const d = i + 1;
          const ok = disponible(d);
          return (
            <span key={d} className="grid place-items-center">
              {ok ? (
                <button
                  type="button"
                  onClick={() => elegir(d)}
                  className="grid h-10 w-10 place-items-center rounded-full bg-sky/15 text-[14px] font-semibold text-sky-deep transition-colors duration-200 hover:bg-sky hover:text-white"
                  aria-label={`Elegir el ${d} de ${MESES[mes.getMonth()]}`}
                >
                  {d}
                </button>
              ) : (
                <span className="grid h-10 w-10 place-items-center text-[14px] text-[#a5a5a5]">{d}</span>
              )}
            </span>
          );
        })}
      </div>
      <p className="mt-5 text-[12px] text-muted">
        Zona horaria: Argentina (GMT-3)
      </p>
    </div>
  );
}
