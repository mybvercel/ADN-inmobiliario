import { FAQ } from "@/lib/site";

/**
 * Textos de la web que ADN puede cambiar desde el panel.
 * `def` es el texto original: si nadie lo cambió, o si se restaura, se usa ese.
 */
export type CampoTexto = { clave: string; nombre: string; def: string; max: number; largo?: boolean };
export type GrupoTextos = { id: string; nombre: string; ancla: string; nota?: string; campos: CampoTexto[] };

const c = (clave: string, nombre: string, def: string, max: number, largo = false): CampoTexto => ({ clave, nombre, def, max, largo });
const DOS = "Los títulos ocupan siempre dos renglones: la letra se achica sola si el texto es más largo.";

const PASOS = [
  ["Diagnóstico", "Nos sentamos con vos y con tu equipo a ver cómo trabajan hoy, operación por operación.", "Un mapa de dónde se te caen las operaciones."],
  ["Plan a medida", "Según lo que aparezca: consultoría, capacitación, mentoring o coaching. Para vos solo, en grupo o en tu oficina.", "Objetivos por semana, cada uno con su responsable."],
  ["Puesta en práctica", "Entrenamos con los casos que tenés en curso y acompañamos al equipo mientras lo aplica.", "Guiones escritos de prelisting, seguimiento e informe al propietario."],
  ["Medición", "Revisamos números y conductas con cada agente, y ajustamos lo que no funcionó.", "Sabés qué cambió y qué falta, agente por agente."],
];
const SERVICIOS = [
  ["Para el dueño", "Coaching 1 a 1 para dejar de ser el cuello de botella: decidir mejor, delegar y que la oficina no se frene cuando no estás."],
  ["Para el equipo", "Capacitación con sus propios casos: la captación que se cayó, el prelisting que no cerró, la objeción que siempre vuelve."],
  ["Para la oficina", "Un manual con quién hace qué en cada operación, para que cuando entra alguien nuevo no haya que explicar todo de cero."],
];
/** Testimonios de DEMOSTRACIÓN (ficticios). Se reemplazan desde el panel por textos reales, con permiso, antes de publicar. */
const TESTIMONIOS = [
  ["Antes cada asesor captaba a su manera. Hoy todos llegan al prelisting con el mismo guion y le explican al propietario por qué conviene la exclusiva.", "Carolina Benítez", "Benítez Propiedades · Córdoba"],
  ["Lo que más valoro es que no nos dieron teoría: trabajaron con nuestros casos reales. Hoy la oficina funciona aunque yo no esté, y por primera vez me tomé unas vacaciones tranquilo.", "Martín Aguirre", "Aguirre Inmobiliaria · Rosario"],
  ["Entró gente nueva al equipo y esta vez se quedó. Tienen un proceso claro, objetivos por semana y alguien que los acompaña desde el primer día.", "Lucía Ferrero", "Ferrero & Asociados · Mendoza"],
];

export const GRUPOS: GrupoTextos[] = [
  {
    id: "portada", nombre: "Portada", ancla: "", nota: DOS,
    campos: [
      c("hero.l1", "Título, renglón 1", "Ordenamos el ADN", 26),
      c("hero.l2", "Título, renglón 2", "de tu inmobiliaria.", 26),
      c("hero.b1", "Botón principal", "Quiero mi diagnóstico", 28),
      c("hero.b2", "Segundo botón", "Agendar reunión", 28),
    ],
  },
  {
    id: "servicios", nombre: "Servicios", ancla: "servicios", nota: DOS,
    campos: [
      c("servicios.l1", "Título en compu, renglón 1", "Entrenamos la parte de la inmobiliaria", 46),
      c("servicios.l1m", "Título en celular, renglón 1", "Entrenamos la parte", 26),
      c("servicios.l2", "Título, renglón 2", "que nadie entrena", 26),
      ...SERVICIOS.flatMap(([t, d], i) => [c(`servicios.${i}.t`, `Servicio ${i + 1}: título`, t, 40), c(`servicios.${i}.d`, `Servicio ${i + 1}: texto`, d, 220, true)]),
    ],
  },
  {
    id: "cobertura", nombre: "Dónde trabajan", ancla: "cobertura", nota: DOS,
    campos: [
      c("cobertura.l1", "Título, renglón 1", "Estés donde estés,", 32),
      c("cobertura.l2", "Título, renglón 2", "llegamos a tu inmobiliaria.", 32),
      c("cobertura.presencial", "Presencial", "En tu oficina, en CABA y Gran Buenos Aires.", 120, true),
      c("cobertura.online", "Online", "Por videollamada, en las 23 provincias y CABA.", 120, true),
    ],
  },
  {
    id: "metodo", nombre: "Los cuatro pasos", ancla: "metodo",
    campos: [
      c("metodo.t", "Título", "Cómo trabajamos con tu oficina", 44),
      ...PASOS.flatMap(([t, d, e], i) => [
        c(`pasos.${i}.t`, `Paso ${i + 1}: título`, t, 30),
        c(`pasos.${i}.d`, `Paso ${i + 1}: qué hacen`, d, 180, true),
        c(`pasos.${i}.e`, `Paso ${i + 1}: resultado`, e, 110, true),
      ]),
    ],
  },
  {
    id: "testimonios", nombre: "Testimonios", ancla: "testimonios",
    nota: "Los tres que vienen cargados son inventados, de muestra. Reemplazalos por testimonios reales, con permiso de cada cliente, antes de difundir la web.",
    campos: [
      c("testimonios.l1", "Título, renglón 1", "Lo que dicen las oficinas", 32),
      c("testimonios.l2", "Título, renglón 2", "que ya trabajan con ADN.", 32),
      ...TESTIMONIOS.flatMap(([x, n, o], i) => [
        c(`testimonios.${i}.x`, `Testimonio ${i + 1}: texto`, x, 320, true),
        c(`testimonios.${i}.n`, `Testimonio ${i + 1}: nombre`, n, 50),
        c(`testimonios.${i}.o`, `Testimonio ${i + 1}: inmobiliaria y ciudad`, o, 60),
      ]),
    ],
  },
  {
    id: "agendar", nombre: "Agendar reunión", ancla: "agendar", nota: DOS,
    campos: [
      c("agendar.l1", "Título en compu, renglón 1", "Reunión estratégica para ver", 36),
      c("agendar.l1m", "Título en celular, renglón 1", "Reunión para ver", 28),
      c("agendar.l2", "Título, renglón 2", "dónde perdés operaciones.", 32),
      c("agendar.p1", "Frase destacada", "Cada inmobiliaria tiene su ADN. En esta reunión analizamos el tuyo.", 120, true),
      c("agendar.p2", "Explicación", "La hace Gonzalo, por videollamada o en tu oficina si estás en CABA. Trabajemos juntos o no, te vas con los primeros pasos.", 240, true),
    ],
  },
  {
    id: "faq", nombre: "Preguntas frecuentes", ancla: "",
    nota: "Aparecen en el globo con el signo de pregunta, en toda la web.",
    campos: FAQ.flatMap((f, i) => [c(`faq.${i}.q`, `Pregunta ${i + 1}`, f.q, 110), c(`faq.${i}.a`, `Respuesta ${i + 1}`, f.a, 500, true)]),
  },
];

export const CAMPOS = new Map(GRUPOS.flatMap((g) => g.campos.map((x) => [x.clave, { ...x, grupo: g }] as const)));
export type Textos = Record<string, string>;
export const TEXTOS_ORIGINALES: Textos = Object.fromEntries([...CAMPOS.values()].map((x) => [x.clave, x.def]));
