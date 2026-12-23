// Biblioteca de recursos (artículos + descargables). Sin videos hasta que ADN los grabe.
// Los temas salen de las publicaciones de @adn.inmobiliario.consultora.
// Los textos son borradores para que ADN los revise y firme.

export type Tema = "Captación" | "Equipos" | "Procesos" | "Liderazgo" | "Experiencia del cliente";
export type Formato = "Artículo" | "Descargable";

export type Bloque = { h?: string; p?: string; lista?: string[] };

export type Recurso = {
  slug: string;
  titulo: string;
  bajada: string;
  tema: Tema;
  formato: Formato;
  minutos: number;
  autor: string;
  cuerpo: Bloque[];
  descargable?: { nombre: string; que_incluye: string[] };
  /** Enlace al archivo (Drive, Dropbox…). Si está, se puede bajar apenas se deja el email. */
  enlace?: string;
  /** Creado o editado desde el panel. */
  propio?: boolean;
};

export const TEMAS: Tema[] = ["Captación", "Equipos", "Procesos", "Liderazgo", "Experiencia del cliente"];

export const RECURSOS: Recurso[] = [
  {
    slug: "inmobiliaria-depende-de-vos",
    titulo: "¿Tu inmobiliaria funciona si te vas dos semanas?",
    bajada: "Un autodiagnóstico de 12 preguntas para ver qué partes de la oficina dependen solo de vos.",
    tema: "Procesos",
    formato: "Descargable",
    minutos: 6,
    autor: "Gonzalo López",
    cuerpo: [
      { p: "Hacé la prueba mental: te vas dos semanas sin teléfono. ¿Quién toma la tasación que entra el lunes? ¿Quién le contesta al propietario que pregunta por qué no hubo visitas? ¿Quién sabe en qué etapa está cada operación?" },
      { p: "Si la respuesta a casi todo es «yo», no tenés un problema de tiempo. Tenés un negocio sin procesos escritos." },
      { h: "Qué mide el autodiagnóstico", lista: ["Captación: si hay un guion de prelisting o cada agente improvisa.", "Seguimiento: si cada operación tiene un responsable y un próximo paso con fecha.", "Equipo: si los roles están escritos o se reparten según quién atiende el teléfono.", "Cliente: si el propietario recibe noticias sin tener que pedirlas."] },
      { p: "Cada respuesta suma o resta. Al final tenés un puntaje por área y sabés por dónde empezar." },
    ],
    descargable: {
      nombre: "Autodiagnóstico: ¿tu inmobiliaria depende de vos? (PDF)",
      que_incluye: ["12 preguntas con puntaje", "Lectura del resultado por área", "Tres primeros pasos según tu puntaje"],
    },
  },
  {
    slug: "crecer-exige-delegar",
    titulo: "Crecer exige delegar. Delegar exige un proceso.",
    bajada: "Por qué el agente estrella que pasa a dueño termina haciendo todo, y cómo cortar ese círculo.",
    tema: "Liderazgo",
    formato: "Artículo",
    minutos: 5,
    autor: "María Iovine",
    cuerpo: [
      { p: "La mayoría de los dueños de inmobiliaria fueron, antes, muy buenos vendiendo. Y eso es justamente lo que los frena: cuando algo sale mal, lo resuelven ellos. Es más rápido. Hasta que deja de serlo." },
      { p: "Delegar no es pasarle una tarea a otro. Es dejar por escrito cómo se hace, qué se espera y cómo te enterás de que salió bien." },
      { h: "Por dónde empezar", lista: ["Elegí una sola tarea que hacés todas las semanas (por ejemplo, el informe al propietario).", "Escribí los pasos tal como los hacés hoy, sin mejorarlos.", "Pasala a alguien del equipo con una fecha de revisión.", "Revisá el resultado, no el método. Ajustá el texto."] },
      { p: "En tres meses tenés el inicio de un manual de procedimientos. Y una oficina que puede crecer sin que vos estés en cada visita." },
    ],
  },
  {
    slug: "planificar-no-es-llenar-un-excel",
    titulo: "Planificar no es llenar un Excel",
    bajada: "Planificar es decidir qué querés que pase y quién se ocupa. El resto es una planilla.",
    tema: "Equipos",
    formato: "Artículo",
    minutos: 4,
    autor: "Roberto C. Corvalán",
    cuerpo: [
      { p: "Diciembre se llena de planillas con objetivos de captación y facturación. En marzo nadie las abre." },
      { p: "Un plan sirve si responde tres cosas: qué resultado buscás, qué conducta lo produce y quién la sostiene cada semana. Si un objetivo no baja a una conducta semanal, es un deseo." },
      { h: "Del objetivo a la semana", lista: ["Objetivo: 4 captaciones en exclusiva por mes.", "Conducta: 10 reuniones de prelisting por mes.", "Semana: 20 llamadas a propietarios de la cartera de consultas viejas.", "Responsable y día de revisión: martes a las 9."] },
    ],
  },
  {
    slug: "la-conversacion-que-evitas",
    titulo: "La conversación que evitás es la que tu equipo necesita",
    bajada: "Precio con el propietario, devolución a un agente que no rinde: cómo encararlas sin romper el vínculo.",
    tema: "Experiencia del cliente",
    formato: "Artículo",
    minutos: 6,
    autor: "María Iovine",
    cuerpo: [
      { p: "La propiedad lleva 90 días publicada, no hubo ofertas y todos en la oficina saben por qué: está cara. Nadie se lo dice al propietario. Se le manda un informe de visitas y se espera que lo entienda solo." },
      { p: "Evitar esa conversación tiene un costo: el propietario se frustra, cambia de inmobiliaria y la próxima vez baja el precio con otro." },
      { h: "Tres pasos para sostenerla", lista: ["Hechos antes que opiniones: visitas, consultas y comparables reales.", "Preguntá antes de proponer: «¿Qué esperabas que pasara a esta altura?».", "Cerrá con un acuerdo con fecha, no con un «lo pensamos»."] },
      { p: "Es el mismo esquema para darle una devolución a un agente. Lo trabajamos con herramientas de Comunicación No Violenta." },
    ],
  },
  {
    slug: "checklist-reunion-de-prelisting",
    titulo: "Checklist para la reunión de prelisting",
    bajada: "Lo que tenés que tener resuelto antes, durante y después de la primera reunión con el propietario.",
    tema: "Captación",
    formato: "Descargable",
    minutos: 3,
    autor: "Gonzalo López",
    cuerpo: [
      { p: "La exclusividad se gana o se pierde en la primera reunión. Casi nunca por el precio: por cómo llegaste preparado." },
      { h: "Qué trae el checklist", lista: ["Antes: qué averiguar de la propiedad y del propietario.", "Durante: el orden de la conversación y las preguntas que no pueden faltar.", "Después: el seguimiento a las 24 horas y a los 7 días."] },
    ],
    descargable: {
      nombre: "Checklist de prelisting (PDF, 2 páginas)",
      que_incluye: ["Antes, durante y después de la reunión", "Preguntas clave para el propietario", "Plantilla de seguimiento a 24 h y 7 días"],
    },
  },
  {
    slug: "tres-preguntas-antes-de-fin-de-ano",
    titulo: "Antes de que termine el año, hacete estas 3 preguntas",
    bajada: "¿Qué te complicó el día a día? ¿Qué proceso cambiarías si dependiera de vos? ¿Qué necesitás para crecer?",
    tema: "Liderazgo",
    formato: "Artículo",
    minutos: 3,
    autor: "Equipo ADN",
    cuerpo: [
      { p: "Tres preguntas que conviene hacerse a uno mismo y, si tenés equipo, hacerle a cada persona en una charla 1 a 1." },
      { lista: ["¿Qué te complicó el trabajo del día a día este año?", "¿Qué proceso cambiarías si dependiera de vos?", "¿Qué necesitás de mí para crecer el año que viene?"] },
      { p: "La tercera es la más incómoda para un líder. También es la que más información te da." },
    ],
  },
];

export function getRecurso(slug: string) {
  return RECURSOS.find((r) => r.slug === slug);
}
