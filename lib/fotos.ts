// Fotos de muestra de Unsplash (licencia libre) para el prototipo.
// Se reemplazan por fotos reales de ADN: oficina, socios, capacitaciones y clientes.
// Ninguna persona de estas fotos es cliente ni socio de ADN: no usarlas para testimonios ni para el equipo.

export function foto(id: string, w = 1200) {
  return `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;
}

export const FOTOS = {
  hero: "1757924461488-ef9ad0670978", // living moderno con ventanales
  capacitacion: "1557804506-669a67965ba0", // capacitación frente a pizarra
  metodo: "1573167507387-6b4b98cb7c13", // reunión de equipo
  llaves: "1763621605783-307c1743e308", // mano con llave sobre casas en miniatura
  oficina: "1782406747386-f81bb4fa4cb2", // oficina en blanco y negro
  diagnostico: "1517048676732-d65bc937f952", // reunión alrededor de una mesa
};

/** Foto de cabecera de cada recurso, según el tema. */
export const FOTO_TEMA: Record<string, string> = {
  Captación: FOTOS.llaves,
  Equipos: FOTOS.metodo,
  Procesos: FOTOS.oficina,
  Liderazgo: FOTOS.capacitacion,
  "Experiencia del cliente": FOTOS.hero,
};
