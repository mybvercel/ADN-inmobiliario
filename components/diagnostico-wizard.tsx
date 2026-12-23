"use client";

import { useCallback, useEffect, useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { Logo } from "./brand";
import { Figura3D } from "./figura-3d";
import { Pill, TwoLines, fit } from "./page-hero";
import { track } from "@/lib/track";
import { waLink } from "@/lib/site";

/* ------------------------------------------------------------------ */
/* Preguntas                                                           */
/* ------------------------------------------------------------------ */

type Area = "captacion" | "seguimiento" | "liderazgo";
type Pregunta = { id: string; corto: string; q: string; ops: string[]; area?: Area; puntos?: (number | null)[] };

const PREGUNTAS: Pregunta[] = [
  { id: "equipo", corto: "Equipo", q: "¿Cuántos asesores integran hoy tu equipo comercial?", ops: ["Trabajo de forma independiente", "Entre 2 y 5", "Entre 6 y 15", "Más de 15"] },
  { id: "exclusividad", corto: "Exclusividad", area: "captacion", q: "¿Qué proporción de tu cartera está captada con autorización exclusiva?", ops: ["Menos del 10 %", "Entre el 10 y el 40 %", "Entre el 40 y el 70 %", "Más del 70 %"] },
  {
    id: "precio",
    corto: "Precio",
    area: "captacion",
    q: "Cuando una propiedad supera el plazo de venta previsto, ¿cómo se gestiona la corrección de precio?",
    ops: ["No hay un criterio: esperamos", "La planteo yo cuando el problema ya es evidente", "Cada asesor la resuelve a su manera", "Con informe de mercado y fecha pactada en el prelisting"],
  },
  { id: "indicadores", corto: "Indicadores", area: "seguimiento", q: "¿Cómo medís la conversión de consultas en visitas y cierres?", ops: ["No la medimos", "Tengo una idea aproximada", "Con planillas que no siempre están al día", "Con indicadores semanales por asesor"] },
  { id: "autonomia", corto: "Autonomía", area: "liderazgo", q: "Si te ausentaras dos semanas, ¿qué pasaría con la operación?", ops: ["Se detendría", "Seguiría, con menos resultados", "Seguiría, pero consultándome todo", "Funcionaría con normalidad"] },
  { id: "prioridad", corto: "Prioridad", q: "¿Cuál es tu prioridad para los próximos 12 meses?", ops: ["Aumentar la captación en exclusiva", "Profesionalizar al equipo comercial", "Ordenar procesos e indicadores", "Retener y desarrollar talento"] },
];

const TOTAL = PREGUNTAS.length + 1; // + datos de contacto
const ETIQUETAS = [...PREGUNTAS.map((p) => p.corto), "Contacto"];

const AREAS: { id: Area; nombre: string; txt: [string, string, string] }[] = [
  {
    id: "captacion",
    nombre: "Captación",
    txt: ["Captás sin exclusividad y sin un criterio de precio: las propiedades se estancan.", "Hay captación, pero falta un prelisting que fije precio y plazos.", "Tu captación tiene método. El desafío es sostenerlo con todo el equipo."],
  },
  {
    id: "seguimiento",
    nombre: "Seguimiento y números",
    txt: ["Sin indicadores no se ve dónde se pierden las operaciones.", "Hay registros, pero no alcanzan para tomar decisiones.", "Medís la conversión. El paso siguiente es usar esos datos para entrenar."],
  },
  {
    id: "liderazgo",
    nombre: "Liderazgo y equipo",
    txt: ["La operación depende de vos: sos el cuello de botella.", "El equipo avanza, pero las decisiones siguen pasando por vos.", "Tu equipo tiene autonomía. Es momento de hacerlo crecer."],
  },
];
const NIVEL = [
  { t: "Urgente", c: "bg-flag text-white" },
  { t: "A ordenar", c: "bg-sky text-ink" },
  { t: "Fuerte", c: "bg-turq text-ink" },
];

function puntosDe(p: Pregunta, i: number) {
  return p.puntos ? p.puntos[i] : i;
}

/* ------------------------------------------------------------------ */
/* ADN de progreso                                                     */
/* ------------------------------------------------------------------ */

const r = (n: number) => Math.round(n * 100) / 100;

/**
 * Geometría de la hélice: cada peldaño cae donde las hebras están más separadas
 * y entre peldaño y peldaño las hebras se cruzan. Se calcula una vez (igual en servidor y navegador).
 */
function geometria(largo: number, ancho: number, n: number, pad: number) {
  const paso = (largo - 2 * pad) / (n - 1);
  const c = ancho / 2;
  const amp = ancho * 0.36;
  const t = (u: number) => Math.PI / 2 + (Math.PI * (u - pad)) / paso;
  const pts: [number, number][] = [];
  for (let u = 4; u <= largo - 4; u += 2) pts.push([u, Math.sin(t(u))]);
  const acum = [0];
  for (let i = 1; i < pts.length; i++) {
    const du = pts[i][0] - pts[i - 1][0];
    const dv = (pts[i][1] - pts[i - 1][1]) * amp;
    acum.push(acum[i - 1] + Math.hypot(du, dv));
  }
  const total = acum[acum.length - 1];
  const largoHasta = (u: number) => {
    const k = pts.findIndex((p) => p[0] >= u);
    return k < 0 ? total : acum[k];
  };
  return {
    c,
    amp,
    total: r(total),
    a: pts.map(([u, s]) => [u, r(c + amp * s)] as const),
    b: pts.map(([u, s]) => [u, r(c - amp * s)] as const),
    rungs: Array.from({ length: n }, (_, i) => r(pad + i * paso)),
    hasta: (i: number) => r(largoHasta(pad + Math.min(i, n - 1) * paso + (i >= n ? pad : 0))),
  };
}

const GV = geometria(560, 92, TOTAL, 26);
const GH = geometria(300, 46, TOTAL, 14);

function AdnProgreso({ paso, vertical }: { paso: number; vertical: boolean }) {
  const g = vertical ? GV : GH;
  const xy = (u: number, v: number) => (vertical ? `${v},${u}` : `${u},${v}`);
  const d = (pts: readonly (readonly [number, number])[]) => "M" + pts.map(([u, v]) => xy(u, v)).join("L");
  const hecho = paso >= TOTAL ? g.total : g.hasta(paso);
  const vb = vertical ? "0 0 240 560" : "0 0 300 46";

  return (
    <svg viewBox={vb} className={`adn-svg overflow-visible ${vertical ? "absolute inset-0 h-full w-full" : "h-full w-full"}`} aria-hidden preserveAspectRatio={vertical ? "xMinYMid meet" : "xMidYMid meet"}>
      {/* Hebras de fondo */}
      <path d={d(g.a)} className="fill-none stroke-white/15" strokeWidth={2} />
      <path d={d(g.b)} className="fill-none stroke-white/15" strokeWidth={2} />
      {/* Hebras ya recorridas */}
      {[g.a, g.b].map((pts, k) => (
        <path
          key={k}
          d={d(pts)}
          className={`adn-hebra fill-none ${k ? "stroke-sky" : "stroke-turq"}`}
          strokeWidth={vertical ? 3 : 2.5}
          strokeLinecap="round"
          strokeDasharray={g.total}
          strokeDashoffset={r(g.total - hecho)}
        />
      ))}
      {/* Peldaños = preguntas */}
      {g.rungs.map((u, i) => {
        const estado = i < paso ? "ok" : i === paso ? "ahora" : "falta";
        const v1 = g.c - g.amp;
        const v2 = g.c + g.amp;
        return (
          <g key={i} data-estado={estado} className="adn-peldano">
            <line {...lin(vertical, u, v1, g.c)} className="adn-base-a" strokeWidth={vertical ? 4 : 3} strokeLinecap="round" />
            <line {...lin(vertical, u, g.c, v2)} className="adn-base-b" strokeWidth={vertical ? 4 : 3} strokeLinecap="round" />
            <circle {...pt(vertical, u, v1)} r={vertical ? 4.5 : 3} className="adn-nodo" />
            <circle {...pt(vertical, u, v2)} r={vertical ? 4.5 : 3} className="adn-nodo" />
            {estado === "ahora" && <circle {...pt(vertical, u, g.c)} r={vertical ? 9 : 6} className="adn-pulso" />}
            {vertical && (
              <text x={v2 + 26} y={u + 4.5} className="adn-etiqueta">
                {ETIQUETAS[i]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function lin(vertical: boolean, u: number, v1: number, v2: number) {
  return vertical ? { x1: v1, y1: u, x2: v2, y2: u } : { x1: u, y1: v1, x2: u, y2: v2 };
}
function pt(vertical: boolean, u: number, v: number) {
  return vertical ? { cx: v, cy: u } : { cx: u, cy: v };
}

/* ------------------------------------------------------------------ */
/* Formulario                                                          */
/* ------------------------------------------------------------------ */

const input =
  "w-full rounded-[14px] border border-line bg-white px-4 py-3.5 text-[16px] text-ink placeholder:text-[#9a9a9a] transition-[border-color,box-shadow] duration-200 focus:border-ink focus:outline-none focus:ring-2 focus:ring-sky/40";

export function DiagnosticoWizard() {
  const [empezado, setEmpezado] = useState(false);
  const [paso, setPaso] = useState(0);
  const [resp, setResp] = useState<Record<string, number>>({});
  const [elegida, setElegida] = useState<number | null>(null);
  const [c, setC] = useState({ nombre: "", inmobiliaria: "", whatsapp: "", empresa_web: "" });
  const [estado, setEstado] = useState<"idle" | "enviando" | "error">("idle");
  const [error, setError] = useState("");
  const id = useId();

  const pregunta = PREGUNTAS[paso];
  const terminado = paso >= TOTAL;

  const elegir = useCallback(
    (i: number) => {
      if (!pregunta || elegida !== null) return;
      setElegida(i);
      setResp((r0) => ({ ...r0, [pregunta.id]: i }));
      setTimeout(() => {
        setElegida(null);
        setPaso((p) => p + 1);
        track("diagnostico_paso", { paso: paso + 1 });
      }, 380);
    },
    [pregunta, elegida, paso],
  );

  // Atajos: 1-4 o A-D eligen; flecha izquierda vuelve.
  useEffect(() => {
    if (empezado) return;
    const onKey = (e: KeyboardEvent) => e.key === "Enter" && empezar();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function empezar() {
    setEmpezado(true);
    track("diagnostico_inicio");
  }

  useEffect(() => {
    if (!empezado || !pregunta) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const i = "1234".indexOf(k) >= 0 ? "1234".indexOf(k) : "abcd".indexOf(k);
      if (i >= 0 && i < pregunta.ops.length) elegir(i);
      if (e.key === "ArrowLeft" && paso > 0) setPaso(paso - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [empezado, pregunta, elegir, paso]);

  const areas = AREAS.map((a) => {
    const pts = PREGUNTAS.filter((p) => p.area === a.id)
      .map((p) => (resp[p.id] === undefined ? null : puntosDe(p, resp[p.id])))
      .filter((x): x is number => x !== null);
    const prom = pts.length ? pts.reduce((s, x) => s + x, 0) / pts.length : 0;
    const nivel = prom >= 2.5 ? 2 : prom >= 1.25 ? 1 : 0;
    return { ...a, nivel };
  });

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!c.nombre.trim()) return setError("Contanos tu nombre.");
    if (!c.inmobiliaria.trim()) return setError("Contanos el nombre de tu inmobiliaria.");
    if (c.whatsapp.replace(/\D/g, "").length < 8) return setError("Dejanos un WhatsApp para coordinar la llamada.");
    setError("");
    setEstado("enviando");

    const valores = PREGUNTAS.filter((p) => resp[p.id] !== undefined && puntosDe(p, resp[p.id]) !== null && p.area);
    const max = valores.length * 3;
    const suma = valores.reduce((s, p) => s + (puntosDe(p, resp[p.id]) ?? 0), 0);
    const puntaje = max ? Math.round((suma / max) * 100) : undefined;
    const desafio = PREGUNTAS.map((p) => `${p.q} → ${resp[p.id] === undefined ? "—" : p.ops[resp[p.id]]}`).join("\n");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo: "diagnostico",
          ...c,
          equipo: PREGUNTAS[0].ops[resp.equipo] ?? undefined,
          desafio,
          puntaje,
          origen: window.location.pathname,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "No pudimos guardar tus datos. Probá de nuevo.");
      track("lead_diagnostico", { puntaje: puntaje ?? 0 });
      setEstado("idle");
      setPaso(TOTAL);
    } catch (err) {
      setError((err as Error).message);
      setEstado("error");
    }
  }

  const encabezado = (
<header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <Link href="/" aria-label="ADN Inmobiliario, inicio" className="text-[22px] text-navy">
          <Logo sub={false} />
        </Link>
        <Link href="/" className="flex items-center gap-2 text-[14px] font-semibold text-muted transition-colors hover:text-ink">
          Salir <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-white text-lg leading-none ring-1 ring-line">×</span>
        </Link>
      </header>
  );

  if (!empezado) {
    return (
      <div className="hero-glow flex min-h-svh flex-col overflow-x-clip bg-paper text-ink">
        {encabezado}
        <main className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 pt-6 pb-16 text-center md:px-8">
          {/* Figuras 3D low-poly de inmobiliaria y ADN alrededor del título */}
          <Figura3D tipo="casa" fase={0.6} className="absolute top-[3%] left-[1%] hidden h-40 w-40 md:block" />
          <Figura3D tipo="adn" fase={2} velocidad={0.6} inclinacion={0.2} className="absolute bottom-[6%] left-[5%] hidden h-36 w-36 md:block" />
          <Figura3D tipo="llave" fase={1.2} velocidad={-0.5} inclinacion={0.25} className="absolute top-[8%] right-[3%] hidden h-32 w-32 md:block" />
          <Figura3D tipo="edificio" fase={0.3} velocidad={0.35} className="absolute right-[1%] bottom-[4%] hidden h-44 w-44 md:block" />

          <div className="wiz-in relative w-full">
            <TwoLines as="h1" className="mx-auto text-center" lines={["Diagnóstico gratuito:", <span key="b">descubrí el <span className="text-sky">ADN de tu inmobiliaria.</span></span>]} style={fit({ chars: 34, pad: 160, max: "3.6rem" })} />
            <div className="mt-8 flex flex-wrap justify-center gap-2.5">
              {["6 preguntas", "2 minutos", "Resultado al instante", "Sin costo"].map((t) => (
                <Pill key={t}>{t}</Pill>
              ))}
            </div>
            <button type="button" onClick={empezar} className="btn btn-primary mt-10 min-h-[58px] px-9 text-[16px]">
              Empezar el diagnóstico <span className="arrow" aria-hidden>⟶</span>
            </button>
            <div className="mx-auto mt-14 grid max-w-3xl gap-3 text-left sm:grid-cols-3">
              {AREAS.map((a, i) => (
                <div key={a.id} className="flex items-center gap-3 rounded-full bg-white py-2.5 pr-5 pl-2.5 ring-1 ring-line">
                  <span className={`font-display grid h-9 w-9 shrink-0 place-items-center rounded-full text-[14px] ${["bg-turq text-ink", "bg-sky text-ink", "bg-ink text-white"][i]}`}>{i + 1}</span>
                  <span className="text-[14px] leading-tight font-semibold">{a.nombre}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[14px] text-muted">Lo revisan los socios de ADN, coaches certificados ICF.</p>
          </div>
        </main>
      </div>
    );
  }

  const contador = (
    <span className="font-display text-turq">
      {Math.min(paso + 1, TOTAL)}
      <span className="text-white/40">/{TOTAL}</span>
    </span>
  );

  return (
    <div className="hero-glow flex min-h-svh flex-col bg-paper text-ink md:h-svh md:min-h-[600px]">
      {encabezado}

      <main className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 gap-6 px-5 pb-10 md:grid-cols-[260px_1fr] md:grid-rows-[minmax(0,1fr)] md:gap-14 md:px-8 md:pb-14">
        <h1 className="sr-only">Diagnóstico de tu inmobiliaria</h1>

        {/* ADN: vertical en compu, horizontal en celular */}
        <aside className="hidden flex-col rounded-[28px] bg-ink p-6 pr-2 text-white md:flex md:max-h-[680px]">
          <div className="flex items-baseline justify-between pr-4">
            <p className="font-display text-[1.25rem]">
              Tu <span className="text-turq">ADN</span>
            </p>
            {!terminado && contador}
          </div>
          <div className="relative mt-5 min-h-0 flex-1">
            <AdnProgreso paso={paso} vertical />
          </div>
        </aside>
        <div className="flex items-center gap-4 rounded-[20px] bg-ink px-4 py-3 text-white md:hidden">
          <div className="h-[46px] min-w-0 flex-1">
            <AdnProgreso paso={paso} vertical={false} />
          </div>
          {terminado ? <span className="font-display text-turq">Listo</span> : contador}
        </div>

        <section className="flex min-w-0 flex-col justify-center-safe md:-mx-2 md:overflow-y-auto md:px-2 md:py-2" aria-live="polite">
          {pregunta && (
            <div key={paso} className="wiz-in">
              <h2 className="font-display max-w-[22ch] text-[1.75rem] leading-[1.12] md:text-[2.6rem]">{pregunta.q}</h2>
              <div className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-10">
                {pregunta.ops.map((op, i) => {
                  const sel = elegida === i || (elegida === null && resp[pregunta.id] === i);
                  return (
                    <button
                      key={op}
                      type="button"
                      onClick={() => elegir(i)}
                      data-sel={sel}
                      className="wiz-op group flex min-h-[68px] items-center gap-4 rounded-full bg-white py-3 pr-7 pl-3 text-left text-[15px] font-semibold leading-snug ring-1 ring-line transition-[box-shadow,background-color,transform] duration-200 hover:ring-2 hover:ring-ink active:scale-[0.98] md:text-[16px]"
                    >
                      <span className="wiz-letra font-display grid h-11 w-11 shrink-0 place-items-center rounded-full bg-paper text-[14px] text-ink transition-colors duration-200">
                        {"ABCD"[i]}
                      </span>
                      {op}
                    </button>
                  );
                })}
              </div>
              <div className="mt-8 flex items-center gap-5 text-[14px] text-muted">
                {paso > 0 && (
                  <button type="button" onClick={() => setPaso(paso - 1)} className="font-semibold text-ink underline underline-offset-4">
                    ← Anterior
                  </button>
                )}
                <span className="hidden md:inline">Podés responder con las teclas A, B, C o D.</span>
              </div>
            </div>
          )}

          {paso === TOTAL - 1 && (
            <form key="contacto" onSubmit={enviar} noValidate className="wiz-in relative">
              <h2 className="font-display max-w-[20ch] text-[1.75rem] leading-[1.12] md:text-[2.6rem]">
                ¿A quién le enviamos <span className="text-sky">el resultado?</span>
              </h2>
              <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
                <input name="empresa_web" tabIndex={-1} autoComplete="off" value={c.empresa_web} onChange={(e) => setC({ ...c, empresa_web: e.target.value })} />
              </div>
              <div className="mt-8 grid max-w-3xl gap-4 md:grid-cols-3">
                {(
                  [
                    ["nombre", "Tu nombre", "text", "name", "Cómo te llamás"],
                    ["inmobiliaria", "Inmobiliaria", "text", "organization", "Nombre de tu inmobiliaria"],
                    ["whatsapp", "WhatsApp", "tel", "tel", "11 2345-6789"],
                  ] as const
                ).map(([k, label, type, ac, ph], i) => (
                  <div key={k}>
                    <label htmlFor={`${id}-${k}`} className="mb-1.5 block text-[14px] font-semibold">
                      {label}
                    </label>
                    <input
                      id={`${id}-${k}`}
                      type={type}
                      autoComplete={ac}
                      placeholder={ph}
                      autoFocus={i === 0}
                      value={c[k]}
                      onChange={(e) => setC({ ...c, [k]: e.target.value })}
                      className={input}
                    />
                  </div>
                ))}
              </div>
              {error && (
                <p role="alert" className="mt-4 text-[14px] font-semibold text-flag">
                  {error}
                </p>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button type="submit" disabled={estado === "enviando"} className="btn btn-primary min-h-[54px] px-7 text-[15px] disabled:opacity-60">
                  {estado === "enviando" ? "Armando tu ADN…" : "Ver el ADN de mi oficina"} <span className="arrow" aria-hidden>⟶</span>
                </button>
                <button type="button" onClick={() => setPaso(paso - 1)} className="text-[14px] font-semibold underline underline-offset-4">
                  ← Anterior
                </button>
              </div>
              <p className="mt-5 max-w-md text-[13px] leading-relaxed text-muted">
                Usamos tus datos solo para enviarte el resultado y coordinar una llamada. <Link href="/privacidad" className="underline underline-offset-2">Privacidad</Link>.
              </p>
            </form>
          )}

          {terminado && (
            <div key="fin" className="wiz-in">
              <h2 className="font-display text-[1.75rem] leading-[1.12] md:text-[2.6rem]">
                {c.nombre.trim().split(" ")[0]}, este es el ADN
                <br />
                <span className="text-sky">de tu oficina hoy.</span>
              </h2>
              <div className="mt-8 grid gap-3 md:grid-cols-3">
                {areas.map((a) => (
                  <div key={a.id} className="flex flex-col rounded-[20px] bg-white p-6 ring-1 ring-line">
                    <span className={`self-start rounded-full px-3 py-1 text-[12px] font-bold ${NIVEL[a.nivel].c}`}>{NIVEL[a.nivel].t}</span>
                    <p className="font-display mt-4 text-[1.2rem] leading-tight">{a.nombre}</p>
                    <p className="mt-2 text-[14px] leading-relaxed text-muted">{a.txt[a.nivel]}</p>
                  </div>
                ))}
              </div>
              <p className="mt-8 max-w-xl text-[15px] leading-relaxed">
                Te escribimos por WhatsApp para coordinar una videollamada y repasar esto juntos: qué ordenar primero y cómo.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <a href={waLink()} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { ubicacion: "fin_diagnostico" })} className="btn btn-primary min-h-[54px] px-7 text-[15px]">
                  Escribinos ahora <span className="arrow" aria-hidden>⟶</span>
                </a>
                <Link href="/" className="text-[14px] font-semibold underline underline-offset-4">
                  Volver al inicio
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
