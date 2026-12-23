"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { num } from "@/lib/admin/nombres";
import { zonasDe } from "@/lib/zonas";
import { Barras, Panel, Vacio, campo } from "./ui";

type Props = {
  puntos: { zona: string; x: number; y: number }[];
  tocados: { k: string; n: number }[];
  fondos: number[];
  paginas: { r: string; t: string }[];
  ruta: string;
  dispositivo: "celular" | "computadora";
  dias: number;
};

/** Escala de un solo tono cálido, de transparente a intenso: resalta sobre los azules de la web. */
function escala() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 1;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, "rgba(255,176,46,0)");
  g.addColorStop(0.25, "rgba(255,176,46,0.55)");
  g.addColorStop(0.6, "rgba(243,98,32,0.62)");
  g.addColorStop(1, "rgba(178,20,24,0.68)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 1);
  return x.getImageData(0, 0, 256, 1).data;
}

/** Dibuja la página real y le pinta encima dónde hizo clic la gente o hasta dónde bajó. */
export function MapaCalor({ puntos, tocados, fondos, paginas, ruta, dispositivo, dias }: Props) {
  const router = useRouter();
  const [cambiando, cambiar] = useTransition();
  const [modo, setModo] = useState<"clics" | "lectura">("clics");
  const [alto, setAlto] = useState(0);
  const [ancho, setAncho] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const marco = useRef<HTMLIFrameElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const base = dispositivo === "celular" ? 390 : 1280;
  const vista = dispositivo === "celular" ? 844 : 800;
  const esc = ancho ? Math.min(1, ancho / base) : 0;

  const ir = (p: Record<string, string>) => cambiar(() => router.push(`/admin/mapa?${new URLSearchParams({ ruta, en: dispositivo, dias: String(dias), ...p })}`, { scroll: false }));

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setAncho(e.contentRect.width));
    if (caja.current) ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);

  const preparar = useCallback(() => {
    const doc = marco.current?.contentDocument;
    if (!doc?.body) return;
    const mostrar = () => {
      doc.querySelectorAll<HTMLElement>("[data-reveal]").forEach((e) => (e.dataset.reveal = "done"));
      setAlto((a) => Math.max(a ? 0 : vista, doc.documentElement.scrollHeight));
    };
    // Los globos flotantes taparían siempre el mismo lugar del mapa.
    const st = doc.createElement("style");
    st.textContent = ".globo, .fixed { display: none !important } header.sticky { position: relative !important } html { scrollbar-width: none }";
    doc.head.append(st);
    mostrar();
    window.setTimeout(mostrar, 700);
  }, [vista]);

  useEffect(() => {
    // Si la página ya estaba cargada antes de que React enganchara el onLoad.
    if (marco.current?.contentDocument?.readyState === "complete" && marco.current.contentWindow?.location.pathname === ruta) preparar();
  }, [preparar, ruta]);

  useEffect(() => {
    const cv = lienzo.current;
    const doc = marco.current?.contentDocument;
    if (!cv || !doc || !alto || !esc) return;
    const W = Math.round(base * esc), H = Math.round(alto * esc);
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext("2d", { willReadFrequently: true })!;

    if (modo === "lectura") {
      if (!fondos.length) return;
      const alcanza = (f: number) => fondos.filter((v) => v >= f - 0.001).length / fondos.length;
      for (let y = 0; y < H; y += 4) {
        ctx.fillStyle = `rgba(11,37,64,${(0.78 * (1 - alcanza(y / H))).toFixed(3)})`;
        ctx.fillRect(0, y, W, 4);
      }
      ctx.font = `600 ${W < 500 ? 12 : 13}px ${getComputedStyle(document.body).fontFamily}`;
      ctx.textBaseline = "middle";
      for (const f of [0.25, 0.5, 0.75, 0.97]) {
        const t = `${Math.round(alcanza(f) * 100)} % llega hasta acá`;
        const y = f * H, a = ctx.measureText(t).width + 20;
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, y - 0.5, W, 1);
        ctx.beginPath();
        ctx.roundRect(8, y - 13, a, 26, 7);
        ctx.fill();
        ctx.fillStyle = "#0b2540";
        ctx.fillText(t, 18, y + 1);
      }
      return;
    }
    if (!puntos.length) return;
    const zonas = new Map(zonasDe(doc).map((z) => [z.clave, z.el.getBoundingClientRect()]));
    const y0 = marco.current?.contentWindow?.scrollY ?? 0;
    const radio = dispositivo === "celular" ? 26 : 30;
    // Con pocos clics cada uno se ve claro; con muchos, solo resalta donde se amontonan.
    const fuerza = Math.max(0.03, Math.min(0.5, 14 / puntos.length));
    for (const p of puntos) {
      const r = zonas.get(p.zona);
      if (!r) continue;
      const x = (r.left + p.x * r.width) * esc, y = (r.top + y0 + p.y * r.height) * esc;
      const g = ctx.createRadialGradient(x, y, 0, x, y, radio);
      g.addColorStop(0, `rgba(0,0,0,${fuerza})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - radio, y - radio, radio * 2, radio * 2);
    }
    const img = ctx.getImageData(0, 0, W, H), tono = escala(), d = img.data;
    let tope = 1;
    for (let i = 3; i < d.length; i += 4) if (d[i] > tope) tope = d[i];
    // El punto más tocado marca el máximo de la escala; con muy pocos clics no se exagera.
    tope = Math.max(tope, 150);
    for (let i = 3; i < d.length; i += 4) {
      if (!d[i]) continue;
      const a = Math.min(255, Math.round((d[i] / tope) * 255));
      d[i - 3] = tono[a * 4];
      d[i - 2] = tono[a * 4 + 1];
      d[i - 1] = tono[a * 4 + 2];
      d[i] = tono[a * 4 + 3];
    }
    ctx.putImageData(img, 0, 0);
  }, [alto, esc, base, modo, puntos, fondos, dispositivo]);

  const opcion = (on: boolean) => `rounded-[7px] px-3.5 py-1.5 transition-colors ${on ? "bg-ink text-white" : "text-muted hover:text-ink"}`;
  const grupo = "flex rounded-[10px] border border-line bg-white p-1 text-[13px] font-semibold";
  const sinDatos = modo === "clics" ? !puntos.length : !fondos.length;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select aria-label="Página" value={ruta} onChange={(e) => ir({ ruta: e.target.value })} className={`${campo} w-full max-w-full min-w-0 truncate py-2 text-[14px] sm:max-w-[320px]`}>
          {paginas.map((p) => <option key={p.r} value={p.r}>{p.t}</option>)}
        </select>
        <div role="group" aria-label="Dispositivo" className={grupo}>
          {(["celular", "computadora"] as const).map((d) => <button key={d} type="button" aria-pressed={d === dispositivo} onClick={() => ir({ en: d })} className={opcion(d === dispositivo)}>{d === "celular" ? "Celular" : "Computadora"}</button>)}
        </div>
        <div role="group" aria-label="Qué mostrar" className={grupo}>
          <button type="button" aria-pressed={modo === "clics"} onClick={() => setModo("clics")} className={opcion(modo === "clics")}>Clics</button>
          <button type="button" aria-pressed={modo === "lectura"} onClick={() => setModo("lectura")} className={opcion(modo === "lectura")}>Hasta dónde leen</button>
        </div>
      </div>

      <div className={`grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px] ${cambiando ? "opacity-60" : ""}`}>
        <div className={sinDatos ? "order-2 lg:order-1" : ""}>
          <div className="max-h-[78vh] overflow-y-auto overscroll-contain rounded-[14px] border border-line bg-[#dfe7ee] p-3 md:p-5">
            <div ref={caja} className="mx-auto w-full" style={{ maxWidth: base }}>
              <div className="relative overflow-hidden bg-white" style={{ height: (alto || vista) * esc, width: base * esc }}>
                <iframe ref={marco} src={ruta} onLoad={preparar} title={`Vista de ${ruta}`} tabIndex={-1} aria-hidden className="pointer-events-none absolute top-0 left-0 origin-top-left border-0" style={{ width: base, height: alto || vista, transform: `scale(${esc})` }} />
                <canvas ref={lienzo} aria-hidden className="absolute top-0 left-0" />
              </div>
            </div>
          </div>
        </div>

        <div className={`space-y-4 ${sinDatos ? "order-1 lg:order-2" : ""}`}>
          {sinDatos && (
            <Panel>
              <Vacio titulo={modo === "clics" ? "Todavía no hay clics acá" : "Todavía no hay lecturas acá"}>
                Se pinta sobre la página a medida que la gente la usa desde {dispositivo === "celular" ? "un celular" : "una computadora"}. Tus visitas con la sesión abierta no cuentan.
              </Vacio>
            </Panel>
          )}
          {modo === "clics" && puntos.length > 0 && (
            <Panel titulo={`${num(puntos.length)} ${puntos.length === 1 ? "clic" : "clics"}`}>
              <div className="h-2.5 rounded-full bg-[linear-gradient(to_right,#fff3dc,#ffb02e,#f36220,#b21418)]" />
              <div className="mt-1.5 flex justify-between text-[13px] text-muted"><span>Pocos</span><span>Muchos</span></div>
            </Panel>
          )}
          {modo === "clics" && tocados.length > 0 && (
            <Panel titulo="Lo más tocado"><Barras filas={tocados} vacio={null} /></Panel>
          )}
          {modo === "lectura" && fondos.length > 0 && (
            <Panel titulo={`${num(fondos.length)} ${fondos.length === 1 ? "lectura" : "lecturas"}`}>
              <p className="text-[14px] leading-relaxed text-muted">Cuanto más oscura está la página, menos gente llegó hasta ahí. Lo importante conviene tenerlo en la parte clara.</p>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
