"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { track } from "@/lib/track";
import { waLink } from "@/lib/site";

type Estado = "idle" | "enviando" | "ok" | "error";

async function enviarLead(data: Record<string, unknown>) {
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, origen: typeof window !== "undefined" ? window.location.pathname : undefined }),
  });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!res.ok || !json.ok) throw new Error(json.error || "No pudimos guardar tus datos. Probá de nuevo.");
}

const input =
  "w-full rounded-[12px] border border-line bg-white px-4 py-3 text-[16px] text-ink placeholder:text-[#9a9a9a] transition-[border-color,box-shadow] duration-200 focus:border-ink focus:outline-none focus:ring-2 focus:ring-sky/40";
const inputInk =
  "w-full rounded-[12px] border border-ink-3 bg-transparent px-4 py-3 text-[16px] text-white placeholder:text-mist/70 transition-[border-color,box-shadow] duration-200 focus:border-sky focus:outline-none focus:ring-4 focus:ring-sky/20";

function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        No completar <input name="empresa_web" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

function Field({ label, hint, children, id }: { label: string; hint?: string; children: ReactNode; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-semibold">
        {label} {hint && <span className="font-normal text-muted">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

/* ---------------- Newsletter (pie) ---------------- */
export function NewsletterForm() {
  const [estado, setEstado] = useState<Estado>("idle");
  const [error, setError] = useState("");
  const id = useId();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setEstado("enviando");
    try {
      await enviarLead({ tipo: "newsletter", email: fd.get("email"), empresa_web: fd.get("empresa_web") });
      track("lead_newsletter");
      setEstado("ok");
    } catch (err) {
      setError((err as Error).message);
      setEstado("error");
    }
  }

  if (estado === "ok") return <p className="mt-5 text-[15px] text-white" role="status">Listo. El próximo martes te llega el primero.</p>;

  return (
    <form onSubmit={onSubmit} className="relative mt-4 flex flex-col gap-2" noValidate>
      <Honeypot />
      <label htmlFor={id} className="sr-only">Tu email</label>
      <input id={id} name="email" type="email" required autoComplete="email" placeholder="tu@email.com" className={inputInk} />
      <button className="btn btn-ghost shrink-0 px-5 text-white" disabled={estado === "enviando"}>
        {estado === "enviando" ? "…" : "Suscribirme"}
      </button>
      {estado === "error" && <p className="absolute top-full mt-2 text-[13px] text-[#ffb4b8]" role="alert">{error}</p>}
    </form>
  );
}

/* ---------------- Recurso con email ---------------- */
export function ResourceGate({ slug, nombre, enlace }: { slug: string; nombre: string; enlace?: string }) {
  const [estado, setEstado] = useState<Estado>("idle");
  const [error, setError] = useState("");
  const id = useId();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setEstado("enviando");
    try {
      await enviarLead({ tipo: "recurso", recurso: slug, nombre: fd.get("nombre"), email: fd.get("email"), empresa_web: fd.get("empresa_web") });
      track("lead_recurso", { recurso: slug });
      setEstado("ok");
    } catch (err) {
      setError((err as Error).message);
      setEstado("error");
    }
  }

  if (estado === "ok" && enlace) {
    return (
      <div role="status" className="rounded-[24px] bg-white p-6">
        <p className="font-serif text-2xl">¡Listo! Ya podés bajarlo.</p>
        <a href={enlace} target="_blank" rel="noopener" className="btn btn-primary mt-5 w-full" onClick={() => track("descarga", { recurso: slug })}>
          Abrir el archivo <span className="arrow" aria-hidden>⟶</span>
        </a>
      </div>
    );
  }

  if (estado === "ok") {
    return (
      <div role="status" className="rounded-[24px] bg-white p-6">
        <p className="font-serif text-2xl">Te lo mandamos a tu mail.</p>
        <p className="mt-2 text-[15px] text-muted">Si en 5 minutos no está, mirá en Promociones o Spam.</p>
        <p className="mt-4"><span className="dato">DATO REAL REQUERIDO: PDF final de «{nombre}»</span></p>
        <Link href="/diagnostico" className="btn btn-ghost mt-6" onClick={() => track("cta_click", { ubicacion: "post_recurso" })}>
          Quiero mi diagnóstico <span className="arrow" aria-hidden>⟶</span>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative space-y-4" noValidate>
      <Honeypot />
      <Field id={`${id}-n`} label="Nombre" hint="(opcional)">
        <input id={`${id}-n`} name="nombre" autoComplete="given-name" className={input} placeholder="Cómo te llamamos" />
      </Field>
      <Field id={`${id}-e`} label="Email">
        <input id={`${id}-e`} name="email" type="email" required autoComplete="email" className={input} placeholder="tu@email.com" aria-describedby={estado === "error" ? `${id}-err` : undefined} />
      </Field>
      {estado === "error" && <p id={`${id}-err`} className="text-[14px] text-flag" role="alert">{error}</p>}
      <button className="btn btn-primary w-full" disabled={estado === "enviando"}>
        {estado === "enviando" ? "Enviando…" : enlace ? "Descargar gratis" : "Mandámelo al mail"}
      </button>
      <p className="text-[13px] text-muted">Te sumamos al mail semanal. Te das de baja con un clic.</p>
    </form>
  );
}

/* ---------------- Pedido de diagnóstico (3 pasos, 5 campos) ---------------- */
const ROLES = ["Dueño/a de inmobiliaria", "Broker o líder de equipo", "Agente inmobiliario", "Otro"];
const EQUIPOS = ["Trabajo solo/a", "2 a 5 personas", "6 a 15", "Más de 15"];

export function DiagnosticoForm() {
  const [paso, setPaso] = useState(0);
  const [datos, setDatos] = useState({ nombre: "", email: "", rol: "", equipo: "", whatsapp: "", empresa_web: "" });
  const [estado, setEstado] = useState<Estado>("idle");
  const [error, setError] = useState("");
  const ref = useRef<HTMLFormElement>(null);
  const id = useId();
  const total = 3;

  const set = (k: keyof typeof datos, v: string) => setDatos((d) => ({ ...d, [k]: v }));

  function valido() {
    if (paso === 0) {
      if (!datos.nombre.trim()) return "Contanos tu nombre.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(datos.email.trim())) return "Revisá el email: parece incompleto.";
    }
    if (paso === 1 && (!datos.rol || !datos.equipo)) return "Elegí una opción en cada pregunta.";
    if (paso === 2 && datos.whatsapp.replace(/\D/g, "").length < 8) return "Dejanos un WhatsApp para coordinar la llamada.";
    return "";
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const msg = valido();
    if (msg) {
      setError(msg);
      return;
    }
    setError("");
    if (paso < total - 1) {
      track("diagnostico_paso", { paso: paso + 1 });
      setPaso(paso + 1);
      requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>("[data-first]")?.focus());
      return;
    }
    setEstado("enviando");
    try {
      await enviarLead({ tipo: "diagnostico", ...datos });
      track("lead_diagnostico", { rol: datos.rol, equipo: datos.equipo });
      setEstado("ok");
    } catch (err) {
      setError((err as Error).message);
      setEstado("error");
    }
  }

  if (estado === "ok") {
    return (
      <div role="status" className="rounded-[24px] bg-white p-7 md:p-9">
        <p className="font-serif text-3xl leading-tight">Gracias, {datos.nombre.split(" ")[0]}. Elegí el horario de la llamada.</p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Si preferís, te escribimos nosotros por WhatsApp para coordinar. <span className="dato">DATO REAL REQUERIDO: plazo de respuesta</span>
        </p>
        <div className="mt-6 grid min-h-56 place-items-center rounded-[18px] border border-dashed border-line bg-paper p-6 text-center">
          <span className="dato">DATO REAL REQUERIDO: link de agenda (Cal.com o Calendly) para embeber acá</span>
        </div>
      </div>
    );
  }

  const chips = (k: "rol" | "equipo", opciones: string[], legend: string, first?: boolean) => (
    <fieldset>
      <legend className="mb-2 text-[14px] font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map((o, i) => {
          const on = datos[k] === o;
          return (
            <label key={o} className={`cursor-pointer rounded-full border px-4 py-2.5 text-[15px] transition-[background-color,border-color,color,transform] duration-200 ease-[var(--ease-out)] active:scale-[0.97] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-sky/30 ${on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink/40"}`}>
              <input type="radio" name={k} value={o} checked={on} onChange={() => set(k, o)} className="sr-only" data-first={first && i === 0 ? "" : undefined} />
              {o}
            </label>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <form ref={ref} onSubmit={onSubmit} noValidate className="relative rounded-[24px] bg-white p-6 md:p-9">
      <Honeypot />
      <div className="flex items-center justify-between text-[13px] text-muted">
        <span>Paso {paso + 1} de {total}</span>
        <span>{["Quién sos", "Tu oficina", "Cómo te contactamos"][paso]}</span>
      </div>
      <div className="mt-3 h-1 overflow-hidden bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={paso + 1} aria-label="Progreso del formulario">
        <div className="h-full origin-left bg-sky-deep transition-transform duration-500 ease-[var(--ease-out)]" style={{ transform: `scaleX(${(paso + 1) / total})` }} />
      </div>

      <div key={paso} className="mt-7 space-y-5 animate-[rise_380ms_var(--ease-out)_both]">
        {paso === 0 && (
          <>
            <Field id={`${id}-n`} label="Nombre y apellido">
              <input id={`${id}-n`} data-first className={input} autoComplete="name" value={datos.nombre} onChange={(e) => set("nombre", e.target.value)} />
            </Field>
            <Field id={`${id}-e`} label="Email">
              <input id={`${id}-e`} type="email" className={input} autoComplete="email" value={datos.email} onChange={(e) => set("email", e.target.value)} />
            </Field>
          </>
        )}
        {paso === 1 && (
          <>
            {chips("rol", ROLES, "¿Cuál es tu rol?", true)}
            {chips("equipo", EQUIPOS, "¿Cuántas personas trabajan en tu oficina?")}
          </>
        )}
        {paso === 2 && (
          <Field id={`${id}-w`} label="WhatsApp" hint="(con código de área)">
            <input id={`${id}-w`} data-first type="tel" inputMode="tel" autoComplete="tel" className={input} placeholder="Ej.: 351 555-1234" value={datos.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
          </Field>
        )}
      </div>

      {error && <p className="mt-4 text-[14px] text-flag" role="alert">{error}</p>}

      <div className="mt-7 flex items-center gap-3">
        {paso > 0 && (
          <button type="button" className="btn btn-ghost px-5 text-muted" onClick={() => { setError(""); setPaso(paso - 1); }}>
            Atrás
          </button>
        )}
        <button className="btn btn-primary flex-1" disabled={estado === "enviando"}>
          {paso < total - 1 ? "Seguir" : estado === "enviando" ? "Enviando…" : "Pedir mi diagnóstico"}
          <span className="arrow" aria-hidden>⟶</span>
        </button>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-muted">
        Usamos tus datos solo para coordinar la llamada. ¿Preferís hablar ya?{" "}
        <a href={waLink()} target="_blank" rel="noopener" className="text-sky-deep underline underline-offset-2" onClick={() => track("whatsapp_click", { ubicacion: "form_diagnostico" })}>
          Escribinos por WhatsApp
        </a>
        .
      </p>
    </form>
  );
}

/* ---------------- Autodiagnóstico (8 preguntas) ---------------- */
const PREGUNTAS: { area: string; q: string }[] = [
  { area: "Captación", q: "Antes de una reunión de prelisting, todos en la oficina se preparan de la misma forma." },
  { area: "Captación", q: "Sabés cuántas captaciones en exclusiva hizo cada agente el mes pasado." },
  { area: "Seguimiento", q: "Cada operación abierta tiene un responsable y un próximo paso con fecha." },
  { area: "Seguimiento", q: "Las consultas que no avanzaron se vuelven a contactar con un criterio, no cuando alguien se acuerda." },
  { area: "Equipo", q: "Los roles de cada persona están escritos y todos los conocen." },
  { area: "Equipo", q: "Un agente nuevo tiene un plan para sus primeros 90 días." },
  { area: "Cliente", q: "El propietario recibe un informe de su propiedad sin tener que pedirlo." },
  { area: "Cliente", q: "Si te vas dos semanas, la oficina sigue cerrando operaciones." },
];
const OPC = [
  { l: "Sí", v: 2 },
  { l: "A veces", v: 1 },
  { l: "No", v: 0 },
];

function lectura(p: number) {
  if (p < 40) return { t: "Hoy todo pasa por vos", d: "La oficina funciona porque vos estás. Es el punto de partida más común y el que más rápido mejora cuando se escriben dos o tres procesos." };
  if (p < 75) return { t: "Hay método, falta sostenerlo", d: "Algunas cosas están ordenadas y otras dependen de quién esté ese día. El salto está en medir y en revisar cada semana." };
  return { t: "Tu oficina ya tiene método", d: "Lo que sigue es escalar: sumar gente sin perder calidad, preparar líderes y, si corresponde, pensar la sucesión." };
}

export function Autodiagnostico() {
  const [resp, setResp] = useState<(number | null)[]>(Array(PREGUNTAS.length).fill(null));
  const [i, setI] = useState(0);
  const [fin, setFin] = useState(false);
  const [estado, setEstado] = useState<Estado>("idle");
  const [error, setError] = useState("");
  const id = useId();

  const puntaje = Math.round((resp.reduce<number>((a, b) => a + (b ?? 0), 0) / (PREGUNTAS.length * 2)) * 100);
  const areas = Array.from(new Set(PREGUNTAS.map((p) => p.area))).map((a) => {
    const idx = PREGUNTAS.map((p, k) => (p.area === a ? k : -1)).filter((k) => k >= 0);
    const s = idx.reduce((acc, k) => acc + (resp[k] ?? 0), 0);
    return { a, pct: Math.round((s / (idx.length * 2)) * 100) };
  });

  function responder(v: number) {
    const n = [...resp];
    n[i] = v;
    setResp(n);
    if (i === 0) track("autodiagnostico_inicio");
    if (i < PREGUNTAS.length - 1) setTimeout(() => setI(i + 1), 160);
    else {
      setTimeout(() => setFin(true), 160);
      track("autodiagnostico_fin", { puntaje: Math.round(((n.reduce<number>((a, b) => a + (b ?? 0), 0)) / 16) * 100) });
    }
  }

  async function pedirInforme(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setEstado("enviando");
    try {
      await enviarLead({ tipo: "autodiagnostico", email: fd.get("email"), puntaje, desafio: areas.map((x) => `${x.a}: ${x.pct}%`).join(" · "), empresa_web: fd.get("empresa_web") });
      track("lead_autodiagnostico", { puntaje });
      setEstado("ok");
    } catch (err) {
      setError((err as Error).message);
      setEstado("error");
    }
  }

  if (fin) {
    const l = lectura(puntaje);
    return (
      <div className="rounded-[24px] bg-white p-6 md:p-9">
        <div className="flex items-end gap-4">
          <span className="font-serif text-7xl leading-none tabular-nums">{puntaje}</span>
          <span className="pb-2 text-muted">/ 100</span>
        </div>
        <p className="mt-4 font-serif text-2xl">{l.t}</p>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{l.d}</p>
        <ul className="mt-6 space-y-3">
          {areas.map((x) => (
            <li key={x.a}>
              <div className="flex justify-between text-[14px]"><span>{x.a}</span><span className="tabular-nums text-muted">{x.pct}%</span></div>
              <div className="mt-1.5 h-1.5 overflow-hidden bg-line">
                <div className="h-full origin-left bg-ink animate-[grow_700ms_var(--ease-out)_both]" style={{ width: `${x.pct}%` }} />
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-8 border-t border-line pt-6">
          {estado === "ok" ? (
            <p role="status" className="text-[15px]">Listo. Te mandamos el informe con los tres primeros pasos para tu puntaje.</p>
          ) : (
            <form onSubmit={pedirInforme} noValidate className="relative">
              <Honeypot />
              <label htmlFor={`${id}-e`} className="block text-[14px] font-semibold">Recibí el informe con los primeros pasos para tu puntaje</label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input id={`${id}-e`} name="email" type="email" autoComplete="email" placeholder="tu@email.com" className={input} />
                <button className="btn btn-ghost shrink-0" disabled={estado === "enviando"}>{estado === "enviando" ? "Enviando…" : "Mandámelo"}</button>
              </div>
              {estado === "error" && <p className="mt-2 text-[14px] text-flag" role="alert">{error}</p>}
            </form>
          )}
          <Link href="#pedir" className="btn btn-primary mt-5 w-full" onClick={() => track("cta_click", { ubicacion: "resultado_autodiagnostico" })}>
            Revisarlo con ADN en una llamada <span className="arrow" aria-hidden>⟶</span>
          </Link>
          <button type="button" className="mt-3 w-full text-[14px] text-muted underline underline-offset-2" onClick={() => { setResp(Array(PREGUNTAS.length).fill(null)); setI(0); setFin(false); }}>
            Volver a empezar
          </button>
        </div>
      </div>
    );
  }

  const p = PREGUNTAS[i];
  return (
    <div className="rounded-[24px] bg-white p-6 md:p-9">
      <div className="flex items-center justify-between text-[13px] text-muted">
        <span>{p.area}</span>
        <span className="tabular-nums">{i + 1} / {PREGUNTAS.length}</span>
      </div>
      <div className="mt-3 h-1 overflow-hidden bg-line" aria-hidden>
        <div className="h-full origin-left bg-sky-deep transition-transform duration-500 ease-[var(--ease-out)]" style={{ transform: `scaleX(${i / PREGUNTAS.length})` }} />
      </div>
      <fieldset key={i} className="mt-7 animate-[rise_360ms_var(--ease-out)_both]">
        <legend className="text-[1.2rem] leading-snug font-semibold md:text-[1.4rem]">{p.q}</legend>
        <div className="mt-7 grid grid-cols-3 gap-2">
          {OPC.map((o) => (
            <button
              type="button"
              key={o.l}
              onClick={() => responder(o.v)}
              aria-pressed={resp[i] === o.v}
              className={`rounded-[14px] border px-3 py-4 text-[16px] font-semibold transition-[background-color,border-color,color,transform] duration-200 ease-[var(--ease-out)] active:scale-[0.97] ${resp[i] === o.v ? "border-ink bg-ink text-white" : "border-line bg-paper hover:border-ink/40"}`}
            >
              {o.l}
            </button>
          ))}
        </div>
      </fieldset>
      {i > 0 && (
        <button type="button" className="mt-5 text-[14px] text-muted underline underline-offset-2" onClick={() => setI(i - 1)}>
          Pregunta anterior
        </button>
      )}
    </div>
  );
}
