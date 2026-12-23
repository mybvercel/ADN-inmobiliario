// Datos de la consultora. Todo lo que no salió de fuentes públicas de ADN está marcado
// con "DATO REAL REQUERIDO" y se muestra en rojo en el prototipo.

export const SITE = {
  nombre: "ADN Inmobiliario",
  lema: "De la intuición al método.",
  url: "https://adninmobiliario.com.ar", // DATO REAL REQUERIDO: dominio definitivo
  instagram: "https://www.instagram.com/adn.inmobiliario.consultora/",
  email: "", // DATO REAL REQUERIDO: email de contacto
  // DATO REAL REQUERIDO: número de WhatsApp institucional. Mientras tanto, el de Gonzalo (perfil público).
  whatsapp: "5491161913831",
  ciudadBase: "Buenos Aires",
};

/** Mensaje con el que se abre el chat con cada socio desde la web. */
export function msgSocio(nombre: string) {
  return `¡Hola ${nombre.split(" ")[0]}! Vengo de la web de ADN Inmobiliario y quiero hacerte una consulta.`;
}

export function waLink(texto = "Hola ADN, vengo de la web y quiero hacer una consulta.", numero = SITE.whatsapp) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

export type Socio = {
  id: string;
  nombre: string;
  rol: string;
  credenciales: string[];
  postura: string;
  bio: string;
  temas: string[];
  whatsapp?: string;
  links?: { label: string; href: string }[];
};

// Fuente: perfiles públicos en agenda-inmobiliaria.com (diciembre 2026), parafraseados.
export const EQUIPO: Socio[] = [
  {
    id: "gonzalo",
    nombre: "Gonzalo López",
    rol: "Socio fundador · Procesos y experiencia del cliente",
    credenciales: ["Martillero y Corredor Público (UTN)", "Coach ontológico certificado ICF", "Ex Property Trainer en hotelería internacional"],
    postura:
      "Trabajó más de 25 años en servicios, buena parte en hotelería internacional. Mira tu oficina como un huésped mira un hotel: cada paso, desde el prelisting hasta el cierre, tiene que estar pensado.",
    bio: "Casi diez años en el sector inmobiliario. Ordena el negocio de agentes que empiezan, brokers y dueños: procesos, seguimiento de cada operación, atención al cliente y roles del equipo.",
    temas: ["Procesos operativos", "Gestión de equipos", "Productividad", "Etapas de crecimiento del agente"],
    whatsapp: "5491161913831",
  },
  {
    id: "maria",
    nombre: "María Iovine",
    rol: "Socia · Venta consultiva y liderazgo comercial",
    credenciales: ["Coach Ontológica Profesional (AACOP)", "Coach inmobiliaria certificada ICF", "Consultora en desarrollo organizacional"],
    postura:
      "Trabaja para que la inmobiliaria no dependa de una sola persona. Por eso arma manuales de procedimientos y acompaña procesos de sucesión.",
    bio: "Más de diez años acompañando empresas y equipos comerciales. Suma Comunicación No Violenta y neuromarketing para que el equipo escuche mejor, capte mejor y sostenga las conversaciones difíciles. Da la charla «Vender más y mejor».",
    temas: ["Venta consultiva", "Liderazgo comercial", "Comunicación No Violenta", "Neuromarketing"],
    whatsapp: "5491157273640",
  },
  {
    id: "roberto",
    nombre: "Roberto C. Corvalán",
    rol: "Socio · Coaching ejecutivo y equipos",
    credenciales: ["Coach profesional certificado ICF", "Coach ejecutivo e inmobiliario", "Mentor RGM"],
    postura:
      "Consultor de empresas y conferencista. Creó Rumbo, una app gratuita para diagnosticar habilidades blandas y bajar objetivos a planes concretos.",
    bio: "Sesiones 1 a 1 para definir objetivos y decidir, capacitaciones in-company para equipos de venta y consultoría para alinear cultura, propósito y estrategia.",
    temas: ["Coaching ejecutivo", "Liderazgo", "Equipos de alto rendimiento", "Calidad de servicio"],
    whatsapp: "5491136830740",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/roberto.corvalan.coach/" },
      { label: "Web", href: "https://www.robertocorvalancoach.com.ar/" },
    ],
  },
];

export const FAQ: { q: string; a: string; dato?: string }[] = [
  {
    q: "¿Cuánto cuesta trabajar con ADN?",
    a: "Depende del formato (individual, grupal o in-company) y de lo que salga del diagnóstico. Preferimos no darte un número antes de entender tu oficina: el precio te lo pasamos por escrito después de la primera llamada, sin letra chica.",
    dato: "Confirmar si el diagnóstico es sin cargo y si hay un precio de referencia publicable.",
  },
  {
    q: "Estoy en el interior. ¿Funciona igual online?",
    a: "Sí. El diagnóstico se hace por videollamada, el entrenamiento es en vivo con tu equipo y el seguimiento también es remoto. Lo presencial lo hacemos en CABA y GBA; para el resto del país, si el programa lo pide, coordinamos un viaje.",
  },
  {
    q: "Recién empiezo como agente. ¿Es para mí?",
    a: "Sí, si querés empezar con orden desde el día uno. Trabajamos las etapas de crecimiento del agente: cómo captar, cómo hacer seguimiento y cómo organizar tu semana para que no se te escapen operaciones.",
  },
  {
    q: "Ya hice cursos de ventas y no cambió nada. ¿Qué tiene esto de distinto?",
    a: "Un curso te da contenido. Nosotros arrancamos por un diagnóstico de tu oficina, entrenamos sobre tus casos reales, acompañamos la puesta en práctica y medimos si cambió algo. Si no se mide, no lo damos por hecho.",
  },
  {
    q: "¿Cuánto tiempo me va a llevar?",
    a: "El diagnóstico es una llamada. Después, el ritmo lo definimos juntos según tu agenda y la del equipo.",
    dato: "Duración de la llamada y carga horaria semanal típica de cada programa.",
  },
  {
    q: "Mi oficina es parte de una franquicia. ¿Pueden trabajar con nosotros?",
    a: "Sí. Trabajamos sobre tu equipo y tus procesos; no reemplazamos el sistema de tu red, lo bajamos a la práctica de tu oficina.",
    dato: "Confirmar que ADN trabaja con oficinas de franquicias.",
  },
];

/** Etapas del trabajo de una oficina: los «pares de bases» del ADN inmobiliario. */
export const ETAPAS = ["Captación", "Prelisting", "Tasación", "Seguimiento", "Cierre", "Equipo", "Liderazgo", "Procesos"];
