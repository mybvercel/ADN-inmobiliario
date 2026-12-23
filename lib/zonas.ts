/**
 * Zonas de una página: encabezado, cada sección y el pie.
 * El mapa de calor guarda cada clic como posición relativa a su zona, así un clic hecho en un celular
 * chico cae en el mismo lugar cuando la página se dibuja con otro ancho.
 */
export function zonasDe(doc: Document): { clave: string; el: HTMLElement }[] {
  const lista: { clave: string; el: HTMLElement }[] = [];
  const cab = doc.querySelector<HTMLElement>("header");
  if (cab && !cab.closest("main")) lista.push({ clave: "encabezado", el: cab });
  const secciones = Array.from(doc.querySelectorAll<HTMLElement>("main > section"));
  if (secciones.length) secciones.forEach((el, i) => lista.push({ clave: el.id || `seccion-${i + 1}`, el }));
  else {
    const main = doc.querySelector<HTMLElement>("main");
    if (main) lista.push({ clave: "contenido", el: main });
  }
  const pie = Array.from(doc.querySelectorAll<HTMLElement>("footer")).find((f) => !f.closest("main"));
  if (pie) lista.push({ clave: "pie", el: pie });
  return lista;
}
