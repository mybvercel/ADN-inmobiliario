// Contenido común a las 6 propuestas de diseño. El texto sale de la bio de Instagram de ADN
// («Cada inmobiliaria tiene su ADN. Te ayudamos a que el tuyo tenga: líderes que inspiran,
// equipos que venden, procesos que ordenan») y de lo que ya estaba en la web.

export function retrato(id: string, w = 900) {
  return `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop&crop=faces`;
}

/** Retratos de muestra (Unsplash). No son los socios: se reemplazan por fotos de Gonzalo, María y Roberto. */
export const RETRATOS = {
  gonzalo: "1790575547164-f5d9b1633916",
  maria: "1604904612715-47bf9d9bc670",
  roberto: "1787724779241-cb5c250ed70b",
  extra1: "1758600587839-56ba05596c69",
  extra2: "1543132220-4bf3de6e10ae",
  extra3: "1637589267610-6c66fc2a086b",
};

export const HERO = {
  titulo: "Cada inmobiliaria tiene su ADN.",
  bajada: "Te ayudamos a que el tuyo tenga líderes que inspiran, equipos que venden y procesos que ordenan.",
  cta: "Quiero mi diagnóstico",
};

export const PILARES = [
  { t: "Líderes que inspiran", d: "Coaching 1 a 1 para dueños y brokers: decidir mejor, delegar y dejar de ser el cuello de botella." },
  { t: "Equipos que venden", d: "Capacitación con tus casos reales: captación, prelisting, objeciones y seguimiento." },
  { t: "Procesos que ordenan", d: "Manual de procedimientos, roles claros y un tablero para saber qué pasa en cada operación." },
];

export const PERFILES = [
  { t: "Dueños", d: "Tu oficina factura, pero todo pasa por vos. Ordenamos procesos y roles para que funcione sin vos." },
  { t: "Brokers y líderes", d: "Tenés equipo y no lográs que todos trabajen igual. Armamos el método y lo entrenamos." },
  { t: "Agentes", d: "Captás, pero sin exclusividad y sin seguimiento. Te damos guiones y una rutina semanal." },
  { t: "Franquicias", d: "Bajamos el método de la marca a cada oficina, con seguimiento por agente." },
];

export const PASOS = [
  { t: "Diagnóstico", d: "Miramos cómo captan, cómo hacen seguimiento y quién hace qué." },
  { t: "Plan a medida", d: "Consultoría, capacitación, mentoring o coaching. Individual, grupal o in-company." },
  { t: "Puesta en práctica", d: "Entrenamos con tus casos reales y acompañamos mientras el equipo lo aplica." },
  { t: "Medición", d: "Revisamos números y conductas. Lo que no cambió, se ajusta." },
];

/** Datos reales de los socios (de sus perfiles). Nada inventado. */
export const DATOS = [
  { n: "3", t: "socios coaches certificados ICF" },
  { n: "25+", t: "años de Gonzalo en servicios y hotelería" },
  { n: "10+", t: "años de María con equipos comerciales" },
  { n: "23", t: "provincias y CABA, online" },
];

export const SOCIOS = [
  { nombre: "Gonzalo López", rol: "Procesos y experiencia del cliente", foto: RETRATOS.gonzalo },
  { nombre: "María Iovine", rol: "Venta consultiva y liderazgo comercial", foto: RETRATOS.maria },
  { nombre: "Roberto C. Corvalán", rol: "Coaching ejecutivo y equipos", foto: RETRATOS.roberto },
];

export const CINTA = ["Captación", "Prelisting", "Tasación", "Seguimiento", "Cierre", "Liderazgo", "Equipos", "Procesos"];

export const PROPUESTAS = [
  { n: 1, nombre: "Property", nota: "Blanco y verde, cortes en diagonal, tarjetas" },
  { n: 2, nombre: "Speaker", nota: "Azul noche, retrato en blanco y negro, Montserrat" },
  { n: 3, nombre: "Bloom", nota: "Lila y arena, tipografía gigante, cinta curva" },
  { n: 4, nombre: "Portfolio", nota: "Naranja y negro, círculo con retrato, línea de tiempo" },
  { n: 5, nombre: "Agencia", nota: "Verde oscuro y lima, collage de fotos, cinta" },
  { n: 6, nombre: "Hélice", nota: "Azul ADN y dorado, la hélice como proceso comercial" },
];
