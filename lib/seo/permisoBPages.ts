import type { Metadata } from "next";
import examConfig from "@/data/dgt/exam.config.json";

const exam = examConfig.realExam;

export const SEO_PAGE_SLUGS = [
  "test-dgt-permiso-b",
  "test-permiso-b",
  "test-carnet-de-conducir",
  "examen-teorico-permiso-b",
  "preguntas-examen-permiso-b",
  "resumen-teorico-permiso-b",
] as const;

export type SeoPageSlug = (typeof SEO_PAGE_SLUGS)[number];

export type SeoCtaTarget = "/test" | "/practice" | "/temas" | "/mistakes" | "/jugar";

export type SeoCta = {
  href: SeoCtaTarget;
  label: string;
};

export type SeoFaq = {
  question: string;
  answer: string;
};

export type SeoBodySection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type SeoSummarySection = {
  title: string;
  topicId: string;
  bullets: string[];
};

export type SeoRelatedPage = {
  slug: SeoPageSlug;
  label: string;
};

export type SeoPageConfig = {
  slug: SeoPageSlug;
  title: string;
  description: string;
  h1: string;
  heroSubcopy: string;
  primaryCta: SeoCta;
  secondaryCta: SeoCta;
  explanation: {
    heading: string;
    paragraphs: string[];
  };
  practiceHeading: string;
  practiceBullets: string[];
  bodySections: SeoBodySection[];
  relatedPages: SeoRelatedPage[];
  faqs: SeoFaq[];
  disclaimer?: string;
  topicHighlightIds?: string[];
  summarySections?: SeoSummarySection[];
  sitemapPriority: number;
};

const examQuestionCount = exam.questionCount;
const examMinutes = exam.timeLimitSeconds / 60;
const examMaxErrors = exam.maxErrors;

export const SEO_PAGE_LABELS: Record<SeoPageSlug, string> = {
  "test-dgt-permiso-b": "Test DGT permiso B",
  "test-permiso-b": "Test permiso B",
  "test-carnet-de-conducir": "Test carnet de conducir",
  "examen-teorico-permiso-b": "Examen teórico permiso B",
  "preguntas-examen-permiso-b": "Preguntas examen permiso B",
  "resumen-teorico-permiso-b": "Resumen teórico permiso B",
};

const pages: SeoPageConfig[] = [
  {
    slug: "test-dgt-permiso-b",
    title: "Test DGT permiso B: simulacro del teórico | Cero Fallos",
    description:
      "Practica con un simulacro tipo DGT para el permiso B: 30 preguntas, 30 minutos y corrección al finalizar.",
    h1: "Test DGT permiso B",
    heroSubcopy:
      "Simulacro tipo examen con temporizador y resultado al terminar. Practica antes de presentarte al teórico del permiso B.",
    primaryCta: { href: "/test", label: "Hacer un simulacro" },
    secondaryCta: { href: "/practice", label: "Practicar antes del test" },
    explanation: {
      heading: "Qué es este simulacro",
      paragraphs: [
        `El simulacro reproduce la lógica básica del examen teórico del permiso B: ${examQuestionCount} preguntas, tiempo limitado y resultado al final. No somos una web oficial de la DGT.`,
        "Respondes todas las preguntas sin ver si aciertas hasta terminar. Al finalizar ves cuántos fallos has tenido y puedes repasar las que te han costado.",
      ],
    },
    practiceHeading: "Qué puedes practicar aquí",
    practiceBullets: [
      "Simulacro completo de 30 preguntas con temporizador de 30 minutos.",
      "Corrección y resultado solo al finalizar, como en el examen.",
      "Repaso de fallos para volver sobre las preguntas que más te cuestan.",
      "Práctica rápida con feedback inmediato si prefieres ir pregunta a pregunta.",
    ],
    bodySections: [
      {
        heading: "Cómo funciona el simulacro",
        paragraphs: [
          "Cada simulacro elige 30 preguntas tipo test con tres opciones. Tienes 30 minutos para responderlas. Puedes moverte entre preguntas, pero no verás si aciertas hasta pulsar finalizar.",
          `Para aprobar el simulacro necesitas como máximo ${examMaxErrors} fallos, igual que en el teórico oficial del permiso B.`,
        ],
      },
    ],
    relatedPages: [
      { slug: "test-permiso-b", label: "Test permiso B" },
      { slug: "examen-teorico-permiso-b", label: "Examen teórico permiso B" },
    ],
    faqs: [
      {
        question: "¿Cuántas preguntas tiene el examen teórico del permiso B?",
        answer: `El examen teórico del permiso B consta de ${examQuestionCount} preguntas tipo test con tres opciones de respuesta.`,
      },
      {
        question: "¿Cuántos fallos se permiten?",
        answer: `Se aprueba con un máximo de ${examMaxErrors} respuestas incorrectas. Con ${examMaxErrors + 1} o más fallos, el examen se considera suspendido.`,
      },
      {
        question: "¿Este test es oficial de la DGT?",
        answer: "No. Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT. Ofrecemos preguntas tipo examen para practicar el teórico del permiso B.",
      },
      {
        question: "¿Puedo ver mis fallos al terminar?",
        answer: "Sí. Al finalizar el simulacro ves tu resultado y puedes repasar las preguntas falladas en la sección de fallos o practicando de nuevo.",
      },
    ],
    disclaimer:
      "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT.",
    sitemapPriority: 0.85,
  },
  {
    slug: "test-permiso-b",
    title: "Test permiso B online: practica el teórico | Cero Fallos",
    description:
      "Haz tests del permiso B online con preguntas tipo examen, práctica rápida, simulacro y revisión de fallos.",
    h1: "Test permiso B online",
    heroSubcopy:
      "Practica el teórico del permiso B con preguntas tipo examen, simulacros cronometrados y repaso de errores.",
    primaryCta: { href: "/test", label: "Empezar test" },
    secondaryCta: { href: "/temas", label: "Ver preguntas por temas" },
    explanation: {
      heading: "Tres formas de prepararte",
      paragraphs: [
        "No hace falta elegir un solo modo. Puedes alternar práctica rápida, simulacros y repaso de fallos según el tiempo que tengas y lo cerca que esté tu examen.",
      ],
    },
    practiceHeading: "Qué puedes practicar aquí",
    practiceBullets: [
      "Práctica rápida: feedback inmediato tras cada respuesta para aprender al momento.",
      "Simulacro: 30 preguntas en 30 minutos, sin ayuda hasta el final.",
      "Fallos: repaso de preguntas que ya has fallado en sesiones anteriores.",
      "Temas: practica señales, prioridad, velocidad y el resto de bloques del teórico.",
    ],
    bodySections: [
      {
        heading: "Práctica rápida vs simulacro",
        bullets: [
          "Práctica rápida: ideal para estudiar a diario y entender cada error al instante.",
          "Simulacro: mide tu nivel real con las mismas condiciones de tiempo y fallos permitidos.",
          "Repaso de fallos: refuerza lo que se repite para no tropezar dos veces con la misma duda.",
        ],
      },
      {
        heading: "Cuándo usar cada modo",
        paragraphs: [
          "Si empiezas a prepararte, la práctica rápida te da ritmo. Cuando lleves unas semanas, alterna simulacros para comprobar si mantienes el margen de fallos. Si suspendes un simulacro, repasa fallos y vuelve a los temas débiles antes del siguiente intento.",
        ],
      },
    ],
    relatedPages: [
      { slug: "test-dgt-permiso-b", label: "Test DGT permiso B" },
      { slug: "preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
    ],
    faqs: [
      {
        question: "¿Puedo hacer tests del permiso B gratis?",
        answer: "Sí. Puedes practicar preguntas, hacer simulacros y repasar fallos sin registrarte.",
      },
      {
        question: "¿Cuántas preguntas tiene el test del permiso B?",
        answer: `El simulacro tipo examen tiene ${examQuestionCount} preguntas. En práctica rápida puedes responder tantas como quieras.`,
      },
      {
        question: "¿Guardáis mi progreso?",
        answer: "El progreso y los fallos se guardan en tu navegador. No necesitas crear una cuenta.",
      },
      {
        question: "¿Son preguntas oficiales de la DGT?",
        answer: "No. Son preguntas redactadas para practicar con formato tipo examen. Cero Fallos no está afiliado a la DGT.",
      },
    ],
    sitemapPriority: 0.85,
  },
  {
    slug: "test-carnet-de-conducir",
    title: "Test carnet de conducir: practica el teórico B | Cero Fallos",
    description:
      "Practica para el carnet de conducir B con preguntas tipo examen, simulacros y repaso de fallos.",
    h1: "Test carnet de conducir",
    heroSubcopy:
      "Prepara el teórico del carnet B con preguntas tipo examen, simulacros y repaso por temas.",
    primaryCta: { href: "/practice", label: "Practicar preguntas" },
    secondaryCta: { href: "/test", label: "Hacer simulacro" },
    explanation: {
      heading: "Enfocado en el permiso B",
      paragraphs: [
        "Cero Fallos está pensado para quienes preparan el permiso B, el carnet de coche. Si buscas practicar el teórico de turismo, aquí encontrarás simulacros, práctica por temas y repaso de fallos.",
        "No cubrimos otros permisos por ahora. Todo el contenido está orientado al examen teórico del permiso B en España.",
      ],
    },
    practiceHeading: "Qué puedes practicar aquí",
    practiceBullets: [
      "Preguntas tipo examen del permiso B con feedback inmediato.",
      "Simulacros de 30 preguntas con temporizador y corrección al final.",
      "Repaso de fallos para no repetir los mismos errores.",
      "Práctica por temas: señales, prioridad, maniobras, documentación y más.",
    ],
    bodySections: [
      {
        heading: "Del carnet B al teórico",
        paragraphs: [
          "El carnet de conducir B exige superar un examen teórico antes de las clases prácticas. Ese teórico evalúa normas de circulación, señales, prioridad, velocidades y seguridad vial, entre otros bloques.",
          "Practicar con tests online te ayuda a familiarizarte con el formato: tres opciones, tiempo limitado y poco margen de error.",
        ],
      },
    ],
    relatedPages: [
      { slug: "test-permiso-b", label: "Test permiso B" },
      { slug: "examen-teorico-permiso-b", label: "Examen teórico permiso B" },
    ],
    faqs: [
      {
        question: "¿Este test sirve para el carnet B?",
        answer: "Sí. Cero Fallos está pensado para quien prepara el permiso B, el carnet de turismo.",
      },
      {
        question: "¿Incluye moto o camión?",
        answer: "No por ahora. Solo cubrimos el teórico del permiso B.",
      },
      {
        question: "¿Es un test oficial?",
        answer: "No. Es una herramienta de práctica independiente. Cero Fallos no está afiliado a la DGT.",
      },
    ],
    disclaimer:
      "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT.",
    sitemapPriority: 0.75,
  },
  {
    slug: "examen-teorico-permiso-b",
    title: "Examen teórico permiso B: cómo practicar | Cero Fallos",
    description:
      "Prepara el examen teórico del permiso B con práctica rápida, simulacro tipo examen y repaso de fallos.",
    h1: "Examen teórico permiso B",
    heroSubcopy:
      "Qué esperar del teórico, cuánto dura y cómo practicarlo antes de presentarte.",
    primaryCta: { href: "/practice", label: "Practicar ahora" },
    secondaryCta: { href: "/test", label: "Hacer simulacro" },
    explanation: {
      heading: "Cómo es el examen teórico",
      paragraphs: [
        `El teórico del permiso B tiene ${examQuestionCount} preguntas, ${examMinutes} minutos de duración y un máximo de ${examMaxErrors} fallos para aprobar. Cada pregunta ofrece tres opciones y solo una es correcta.`,
        "En el examen real no recibes feedback hasta terminar. Por eso conviene entrenar también con simulacros que reproduzcan esa condición.",
      ],
    },
    practiceHeading: "Qué puedes practicar aquí",
    practiceBullets: [
      "Práctica rápida para ir ganando confianza pregunta a pregunta.",
      "Simulacros con temporizador y corrección al finalizar.",
      "Repaso de fallos para cerrar dudas que se repiten.",
      "Tests por tema cuando un bloque concreto te cuesta más.",
    ],
    bodySections: [
      {
        heading: "Por qué practicar y repasar",
        bullets: [
          "El tiempo limitado obliga a decidir con rapidez; practicar reduce la sensación de ir apurado.",
          "Con solo tres fallos de margen, un tema débil puede hacerte suspender.",
          "Repasar errores evita memorizar respuestas sin entender la norma detrás.",
          "Varios simulacros seguidos con pocos fallos son mejor señal que un único buen resultado.",
        ],
      },
      {
        heading: "Datos del examen",
        paragraphs: [
          `${examQuestionCount} preguntas · ${examMinutes} minutos · máximo ${examMaxErrors} fallos para aprobar.`,
        ],
      },
    ],
    relatedPages: [
      { slug: "resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { slug: "test-dgt-permiso-b", label: "Test DGT permiso B" },
    ],
    faqs: [
      {
        question: "¿Cuánto dura el examen teórico del permiso B?",
        answer: `Tienes ${examMinutes} minutos para responder ${examQuestionCount} preguntas.`,
      },
      {
        question: "¿Cuántos fallos se permiten?",
        answer: `Puedes fallar como máximo ${examMaxErrors} preguntas. Con ${examMaxErrors + 1} o más, suspendes.`,
      },
      {
        question: "¿Recibes ayuda durante el examen?",
        answer: "No. En el examen real no hay feedback hasta terminar. Los simulacros de Cero Fallos funcionan igual.",
      },
      {
        question: "¿Cómo sé si estoy preparado?",
        answer: "Una buena señal es hacer varios simulacros seguidos con 0, 1 o 2 fallos y sentirte seguro con los temas más habituales.",
      },
    ],
    sitemapPriority: 0.8,
  },
  {
    slug: "preguntas-examen-permiso-b",
    title: "Preguntas examen permiso B: practica por temas | Cero Fallos",
    description:
      "Practica preguntas tipo examen del permiso B por temas: señales, prioridad, velocidad, maniobras, luces y más.",
    h1: "Preguntas del examen permiso B",
    heroSubcopy:
      "Practica preguntas tipo examen organizadas por temas del teórico del permiso B.",
    primaryCta: { href: "/practice", label: "Practicar preguntas" },
    secondaryCta: { href: "/temas", label: "Ver temas" },
    explanation: {
      heading: "Preguntas por bloques del teórico",
      paragraphs: [
        "El examen mezcla temas: señales, prioridad, velocidades, maniobras, luces, seguridad vial y documentación, entre otros. Practicar por bloques te permite reforzar lo que más te cuesta antes de hacer un simulacro completo.",
      ],
    },
    practiceHeading: "Qué puedes practicar aquí",
    practiceBullets: [
      "Práctica rápida con feedback inmediato en cualquier tema.",
      "Sesiones filtradas por tema con preguntas del banco publicado.",
      "Simulacros completos cuando quieras medir tu nivel global.",
      "Repaso de fallos para volver sobre preguntas concretas.",
    ],
    bodySections: [],
    relatedPages: [
      { slug: "test-permiso-b", label: "Test permiso B" },
      { slug: "resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
    ],
    topicHighlightIds: [
      "senales",
      "prioridad",
      "velocidad-distancias",
      "maniobras",
      "luces",
      "seguridad",
      "documentacion",
    ],
    faqs: [
      {
        question: "¿De dónde salen las preguntas?",
        answer: "Son preguntas redactadas para practicar con formato tipo examen. No son el banco oficial de la DGT.",
      },
      {
        question: "¿Puedo practicar solo un tema?",
        answer: "Sí. En la sección de temas eliges el bloque que quieras reforzar.",
      },
      {
        question: "¿Cuántas preguntas hay por tema?",
        answer: "Depende del tema. Cada ficha muestra cuántas preguntas publicadas hay disponibles.",
      },
    ],
    disclaimer:
      "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT.",
    sitemapPriority: 0.8,
  },
  {
    slug: "resumen-teorico-permiso-b",
    title: "Resumen teórico permiso B: temas clave para repasar | Cero Fallos",
    description:
      "Repasa los temas clave del teórico del permiso B y practica con preguntas tipo examen.",
    h1: "Resumen teórico permiso B",
    heroSubcopy:
      "Un repaso compacto de los bloques que más salen en el teórico, con enlaces para practicar cada tema.",
    primaryCta: { href: "/temas", label: "Practicar por temas" },
    secondaryCta: { href: "/test", label: "Hacer simulacro" },
    explanation: {
      heading: "Para repasar antes del examen",
      paragraphs: [
        "Este resumen no sustituye practicar con preguntas, pero te ayuda a ubicar los bloques clave del teórico. Después de leer cada apartado, practica con tests del tema para fijar lo aprendido.",
      ],
    },
    practiceHeading: "Qué puedes practicar aquí",
    practiceBullets: [
      "Tests por tema para cada bloque del resumen.",
      "Práctica rápida con corrección inmediata.",
      "Simulacros completos para comprobar tu nivel global.",
      "Repaso de fallos cuando detectes lagunas concretas.",
    ],
    bodySections: [],
    relatedPages: [
      { slug: "preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
      { slug: "examen-teorico-permiso-b", label: "Examen teórico permiso B" },
    ],
    summarySections: [
      {
        title: "Señales",
        topicId: "senales",
        bullets: [
          "Reconoce señales de prohibición, obligación, peligro e indicación.",
          "Presta atención a semáforos, marcas viales y señales temporales.",
          "En duda, piensa qué conducta exige la señal, no solo su forma.",
        ],
      },
      {
        title: "Prioridad",
        topicId: "prioridad",
        bullets: [
          "En intersecciones sin señalizar, rige la prioridad a la derecha.",
          "En glorietas, quien circula dentro tiene preferencia salvo señal en contra.",
          "Peatones, ciclistas y vehículos prioritarios tienen normas específicas.",
        ],
      },
      {
        title: "Velocidad y distancias",
        topicId: "velocidad-distancias",
        bullets: [
          "Respeta límites genéricos y los de señalización específica.",
          "Adapta la velocidad a visibilidad, tráfico y estado de la vía.",
          "Mantén distancia de seguridad suficiente para frenar a tiempo.",
        ],
      },
      {
        title: "Maniobras",
        topicId: "maniobras",
        bullets: [
          "Señaliza incorporaciones, cambios de carril y giros con antelación.",
          "Adelanta solo cuando sea seguro y esté permitido.",
          "La marcha atrás y el cambio de sentido tienen restricciones concretas.",
        ],
      },
      {
        title: "Luces",
        topicId: "luces",
        bullets: [
          "Usa luces de cruce o carretera según visibilidad y tipo de vía.",
          "Con lluvia, niebla o poca visibilidad activa el alumbrado obligatorio.",
          "Las luces de emergencia solo en situaciones permitidas.",
        ],
      },
      {
        title: "Conductor",
        topicId: "estado-conductor",
        bullets: [
          "Alcohol, drogas y ciertos medicamentos afectan la conducción.",
          "Fatiga y distracciones aumentan el riesgo de error.",
          "Conducir implica estar en condiciones físicas y mentales adecuadas.",
        ],
      },
      {
        title: "Seguridad",
        topicId: "seguridad",
        bullets: [
          "Cinturón y sistemas de retención infantil son obligatorios.",
          "Revisa neumáticos, frenos y elementos básicos del vehículo.",
          "Anticipa riesgos: observa espejos, puntos ciegos y entorno.",
        ],
      },
      {
        title: "Documentación",
        topicId: "documentacion",
        bullets: [
          "Lleva permiso de conducir, permiso de circulación e ITV en regla.",
          "El seguro obligatorio debe estar vigente.",
          "Conoce las obligaciones del titular y del conductor habitual.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Este resumen basta para aprobar?",
        answer: "No por sí solo. Es un mapa de temas; lo que más ayuda es practicar preguntas y hacer simulacros.",
      },
      {
        question: "¿Puedo practicar cada tema del resumen?",
        answer: "Sí. Cada bloque enlaza a su ficha de práctica por tema.",
      },
      {
        question: "¿Está actualizado con la normativa?",
        answer: "Trabajamos con preguntas revisadas de forma continua. Para detalle legal, consulta fuentes oficiales.",
      },
    ],
    sitemapPriority: 0.75,
  },
];

const pageBySlug = new Map(pages.map((page) => [page.slug, page]));

export function getSeoPageConfig(slug: string): SeoPageConfig | undefined {
  return pageBySlug.get(slug as SeoPageSlug);
}

export function getAllSeoPageConfigs(): SeoPageConfig[] {
  return pages;
}

export function buildSeoPageMetadata(config: SeoPageConfig): Metadata {
  const path = `/${config.slug}`;

  return {
    title: { absolute: config.title },
    description: config.description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: config.title,
      description: config.description,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: config.title,
      description: config.description,
    },
  };
}
