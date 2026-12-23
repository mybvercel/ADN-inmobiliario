import type { Bloque } from "@/lib/recursos";

/** El editor usa texto simple: «## » para subtítulos, «- » para listas y un renglón en blanco entre párrafos. */
export function textoABloques(t: string): Bloque[] {
  const out: Bloque[] = [];
  let parrafo: string[] = [], lista: string[] = [];
  const cerrar = () => {
    if (parrafo.length) out.push({ p: parrafo.join(" ") });
    if (lista.length) out.push({ lista });
    parrafo = [];
    lista = [];
  };
  for (const cruda of t.replace(/\r/g, "").split("\n")) {
    const l = cruda.trim();
    if (!l) cerrar();
    else if (/^#+\s/.test(l)) {
      cerrar();
      out.push({ h: l.replace(/^#+\s+/, "") });
    } else if (/^[-•*]\s/.test(l)) {
      if (parrafo.length) cerrar();
      lista.push(l.replace(/^[-•*]\s+/, ""));
    } else {
      if (lista.length) cerrar();
      parrafo.push(l);
    }
  }
  cerrar();
  return out;
}

export function bloquesATexto(b: Bloque[]) {
  return b.map((x) => [x.h && `## ${x.h}`, x.p, x.lista?.map((l) => `- ${l}`).join("\n")].filter(Boolean).join("\n\n")).join("\n\n");
}
