import type { Metadata } from "next";
import type { SeoLandingPageType } from "@/lib/analytics/events";
import { formatReviewDate } from "./reviewDate";
import { buildShareMetadata } from "./shareMetadata";
import examConfig from "@/data/dgt/exam.config.json";

const exam = examConfig.realExam;

/** Date the resumen page was last checked against the sources it cites. */
export const RESUMEN_REVIEWED_AT = "2026-12-12";

/** Date the por libre guide was last checked against the sources it cites. */
export const POR_LIBRE_REVIEWED_AT = "2026-12-12";

/** DGT tasa 2.1 (exam application for a driving licence), 2026 amount. */
export const DGT_TASA_2_1_EUR = "94,05";

/** DGT tasa 4.1 (traslado de expediente), 2026 amount. */
export const DGT_TASA_4_1_EUR = "8,67";

const DGT_EXAM_APPLICATION_URL =
  "https://sede.dgt.gob.es/es/permisos-de-conducir/obtencion-y-gestion-de-permisos/solicitud-de-prueba-de-aptitud-de-examen/";
const DGT_FILE_TRANSFER_URL =
  "https://www.dgt.es/nuestros-servicios/permisos-de-conducir/obtener-un-nuevo-permiso-de-conducir/traslado-de-expediente/";
const DGT_RISK_VIDEO_NEWS_URL =
  "https://www.dgt.es/comunicacion/noticias/20251020-examen-teorico-la-importancia-de-conocer-el-riesgo/";

export const SEO_PAGE_SLUGS = [
  "examen-dgt",
  "test-dgt",
  "permiso-b",
  "que-se-puede-conducir-con-el-permiso-b",
  "test-dgt-permiso-b",
  "test-permiso-b",
  "test-carnet-de-conducir",
  "examen-teorico-permiso-b",
  "preguntas-examen-permiso-b",
  "resumen-teorico-permiso-b",
  "examen-teorico-por-libre",
] as const;

export type SeoPageSlug = (typeof SEO_PAGE_SLUGS)[number];

export type SeoCtaTarget =
  | "/test"
  | "/practice"
  | "/temas"
  | "/mistakes"
  | "/jugar"
  | `/${SeoPageSlug}`
  | `/temas/${string}`;

export type SeoCta = {
  href: SeoCtaTarget;
  label: string;
};

/** Link to a focused study page (lib/seo/studyPages.ts). */
export type SeoStudyLink = {
  href: `/${string}`;
  label: string;
};

export type SeoOfficialSource = {
  label: string;
  href: string;
};

export type SeoFaq = {
  question: string;
  answer: string;
};

export type SeoBodySection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Render the bullets as numbered steps. */
  ordered?: boolean;
  /** Official page for this section, linked right after it. */
  officialLink?: SeoOfficialSource;
};

export type SeoSummarySection = {
  title: string;
  topicId: string;
  bullets: string[];
  trap?: string;
  /** Focused study pages for this block, shown before the generic topic link. */
  studyLinks?: SeoStudyLink[];
  /**
   * Editorial mini-test pick for this block. If it stops being public, the
   * page falls back to another question from the same topic.
   */
  miniTestQuestionId?: string;
};

export type SeoMiniTestConfig = {
  heading: string;
  intro: string;
  resultHref: string;
  resultLabel: string;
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
  officialSources?: SeoOfficialSource[];
  inContextCta?: SeoCta;
  inContextCtaNote?: string;
  footerHeading?: string;
  footerSubcopy?: string;
  showExamFacts?: boolean;
  /** YYYY-MM-DD: the date the page content was last checked against its sources. */
  reviewedAt?: string;
  /** When set, the page sends seo_landing_viewed with this page type. */
  analyticsPageType?: SeoLandingPageType;
  miniTest?: SeoMiniTestConfig;
  sitemapPriority: number;
};

const examQuestionCount = exam.questionCount;
const examMinutes = exam.timeLimitSeconds / 60;
const examMaxErrors = exam.maxErrors;

export const SEO_PAGE_LABELS: Record<SeoPageSlug, string> = {
  "examen-dgt": "Examen DGT",
  "test-dgt": "Test DGT",
  "permiso-b": "Permiso B",
  "que-se-puede-conducir-con-el-permiso-b": "Qué se puede conducir con el permiso B",
  "test-dgt-permiso-b": "Test DGT permiso B",
  "test-permiso-b": "Test permiso B",
  "test-carnet-de-conducir": "Test carnet de conducir",
  "examen-teorico-permiso-b": "Examen teórico permiso B",
  "preguntas-examen-permiso-b": "Preguntas examen permiso B",
  "resumen-teorico-permiso-b": "Resumen teórico permiso B",
  "examen-teorico-por-libre": "Examen teórico por libre",
};

const adjacentPermitsSection: SeoBodySection = {
  heading: "Otros permisos relacionados",
  paragraphs: [
    "El permiso B es el carnet de coche. Si estás buscando información sobre AM, A1, A2, B1 o permiso de circulación, revisa siempre la información oficial de la DGT. Cero Fallos se centra ahora en practicar el teórico del permiso B.",
  ],
};

const pages: SeoPageConfig[] = [
  {
    slug: "examen-dgt",
    title: "Examen DGT: practica el teórico del permiso B | Cero Fallos",
    description:
      "Prepara el examen teórico del permiso B con práctica rápida, simulacro tipo DGT y revisión de fallos.",
    h1: "Examen DGT para el permiso B",
    heroSubcopy:
      "Practica el teórico del permiso B con preguntas tipo examen y simulacros antes de presentarte.",
    primaryCta: { href: "/test", label: "Hacer simulacro" },
    secondaryCta: { href: "/practice", label: "Practicar preguntas" },
    explanation: {
      heading: "Qué es el examen teórico del permiso B",
      paragraphs: [
        `El teórico del permiso B evalúa normas de circulación, señales, prioridad, velocidad y seguridad vial, entre otros bloques. En el examen real hay ${examQuestionCount} preguntas, ${examMinutes} minutos y un máximo de ${examMaxErrors} fallos para aprobar.`,
        "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT. Te ayudamos a practicar con preguntas tipo examen y simulacros del permiso B.",
      ],
    },
    practiceHeading: "Cómo practicar antes del examen",
    practiceBullets: [
      "Práctica rápida con feedback inmediato para ir ganando confianza.",
      "Simulacros de 30 preguntas con temporizador y corrección al final.",
      "Repaso de fallos para no repetir las mismas dudas.",
      "Práctica por temas cuando un bloque concreto te cuesta más.",
    ],
    bodySections: [
      {
        heading: "Simulacro tipo DGT",
        paragraphs: [
          "Un simulacro reproduce la lógica básica del examen: tiempo limitado, sin ver si aciertas hasta terminar y poco margen de error. Hacer varios simulacros seguidos con pocos fallos es mejor señal que un único buen resultado aislado.",
        ],
      },
      {
        heading: "Errores frecuentes al preparar el examen",
        bullets: [
          "Estudiar solo leyendo sin practicar preguntas tipo test.",
          "Hacer un solo simulacro y darlo por suficiente.",
          "No repasar los fallos que se repiten en distintas sesiones.",
          "Dejar temas débiles (señales, prioridad, velocidad) para el final.",
        ],
      },
    ],
    relatedPages: [
      { slug: "test-dgt", label: "Test DGT" },
      { slug: "test-dgt-permiso-b", label: "Test DGT permiso B" },
      { slug: "examen-teorico-permiso-b", label: "Examen teórico permiso B" },
    ],
    faqs: [
      {
        question: "¿El examen DGT del permiso B tiene 30 preguntas?",
        answer: `Sí. El teórico del permiso B consta de ${examQuestionCount} preguntas tipo test con tres opciones.`,
      },
      {
        question: "¿Cuántos fallos se permiten?",
        answer: `Puedes fallar como máximo ${examMaxErrors} preguntas. Con ${examMaxErrors + 1} o más, suspendes.`,
      },
      {
        question: "¿Cero Fallos es oficial de la DGT?",
        answer: "No. Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT. Ofrecemos práctica y simulacros para el permiso B.",
      },
      {
        question: "¿Puedo practicar gratis?",
        answer: "Sí. Puedes practicar preguntas, hacer simulacros y repasar fallos sin registrarte.",
      },
    ],
    disclaimer:
      "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT.",
    sitemapPriority: 0.85,
  },
  {
    slug: "test-dgt",
    title: "Test DGT online para permiso B | Cero Fallos",
    description:
      "Haz un test tipo DGT para el permiso B: práctica rápida, simulacro de 30 preguntas y repaso de fallos.",
    h1: "Test DGT online",
    heroSubcopy:
      "Empieza un test tipo DGT para el permiso B: práctica rápida, simulacro completo o repaso de fallos.",
    primaryCta: { href: "/test", label: "Empezar test" },
    secondaryCta: { href: "/practice", label: "Practicar antes" },
    explanation: {
      heading: "Test rápido o simulacro completo",
      paragraphs: [
        "Puedes hacer un test corto con feedback inmediato o un simulacro de 30 preguntas con temporizador, como en el examen real. Ambos modos ayudan a preparar el teórico del permiso B.",
        "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT.",
      ],
    },
    practiceHeading: "Qué puedes hacer ahora",
    practiceBullets: [
      "Práctica rápida: ideal para estudiar a diario con corrección al momento.",
      "Simulacro: 30 preguntas en 30 minutos, sin ayuda hasta el final.",
      "Repaso de fallos: refuerza lo que ya has fallado en sesiones anteriores.",
      "Temas: practica señales, prioridad, velocidad y el resto de bloques.",
    ],
    bodySections: [
      {
        heading: "Cuándo usar práctica rápida",
        paragraphs: [
          "La práctica rápida encaja cuando quieres avanzar pregunta a pregunta, entender cada error al instante y no necesitas medir el tiempo completo del examen.",
        ],
      },
      {
        heading: "Cuándo hacer un simulacro",
        paragraphs: [
          "El simulacro conviene cuando ya llevas unas semanas practicando y quieres comprobar si mantienes el margen de fallos permitido con tiempo limitado.",
        ],
      },
      {
        heading: "Cómo revisar los fallos",
        paragraphs: [
          "Al terminar un simulacro ves el resultado y puedes repasar las preguntas falladas. Volver sobre esos fallos antes del siguiente test reduce errores repetidos.",
        ],
      },
    ],
    relatedPages: [
      { slug: "test-dgt-permiso-b", label: "Test DGT permiso B" },
      { slug: "test-permiso-b", label: "Test permiso B" },
      { slug: "examen-dgt", label: "Examen DGT" },
    ],
    faqs: [
      {
        question: "¿Este test DGT es oficial?",
        answer: "No. Es una herramienta de práctica independiente. Cero Fallos no está afiliado a la DGT.",
      },
      {
        question: "¿Cuántas preguntas tiene el simulacro?",
        answer: `El simulacro tipo examen tiene ${examQuestionCount} preguntas y ${examMinutes} minutos.`,
      },
      {
        question: "¿Puedo practicar gratis?",
        answer: "Sí. Puedes hacer tests y simulacros sin crear cuenta.",
      },
    ],
    disclaimer:
      "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT.",
    sitemapPriority: 0.85,
  },
  {
    slug: "permiso-b",
    title: "Permiso B: practica el teórico del carnet de coche | Cero Fallos",
    description:
      "Prepara el permiso B con preguntas tipo examen, simulacro online y repaso por temas.",
    h1: "Permiso B",
    heroSubcopy:
      "Practica el teórico del carnet de conducir B con preguntas tipo examen, simulacros y repaso por temas.",
    primaryCta: { href: "/practice", label: "Practicar teórico" },
    secondaryCta: { href: "/test", label: "Hacer simulacro" },
    explanation: {
      heading: "Qué es el permiso B",
      paragraphs: [
        "El permiso B es el carnet de conducir de turismo, el que permite conducir un coche de uso habitual una vez superas el teórico y las prácticas.",
        "En Cero Fallos puedes preparar el examen teórico del permiso B con preguntas tipo test, simulacros y repaso de fallos. No cubrimos otros permisos por ahora.",
      ],
    },
    practiceHeading: "Qué se practica en el examen teórico",
    practiceBullets: [
      "Señales, marcas viales y semáforos.",
      "Prioridad, glorietas e intersecciones.",
      "Velocidades, distancias y maniobras.",
      "Documentación, luces, seguridad y estado del conductor.",
    ],
    bodySections: [
      {
        heading: "Temas habituales del permiso B",
        paragraphs: [
          "El teórico mezcla bloques que aparecen una y otra vez en los tests: señales, prioridad, velocidad, maniobras, luces, seguridad vial y documentación. Practicar por tema ayuda antes de un simulacro completo.",
        ],
      },
      {
        heading: "Cómo usar Cero Fallos para estudiar",
        bullets: [
          "Empieza con práctica rápida si estás comenzando.",
          "Alterna simulacros cuando quieras medir tu nivel real.",
          "Repasa fallos para cerrar lagunas concretas.",
          "Usa la sección de temas para reforzar un bloque débil.",
        ],
      },
      adjacentPermitsSection,
    ],
    relatedPages: [
      { slug: "que-se-puede-conducir-con-el-permiso-b", label: "Qué se puede conducir con el permiso B" },
      { slug: "resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { slug: "preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
    ],
    faqs: [
      {
        question: "¿El permiso B es el carnet de coche?",
        answer: "Sí. El permiso B es el carnet de conducir de turismo, el carnet de coche habitual.",
      },
      {
        question: "¿Puedo practicar el teórico gratis?",
        answer: "Sí. Puedes practicar preguntas y hacer simulacros sin registrarte.",
      },
      {
        question: "¿Cero Fallos prepara otros permisos?",
        answer: "No por ahora. Cero Fallos se centra en el teórico del permiso B.",
      },
    ],
    disclaimer:
      "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT.",
    sitemapPriority: 0.8,
  },
  {
    slug: "que-se-puede-conducir-con-el-permiso-b",
    title:
      "Qué se puede conducir con el permiso B, además de un turismo | Cero Fallos",
    description:
      "El permiso B cubre turismos y furgonetas de hasta 3.500 kg y 8 pasajeros más el conductor. También ciclomotores, remolques con límites y, en España, motos de 125 cc con más de 3 años de carnet.",
    h1: "Qué se puede conducir con el permiso B",
    heroSubcopy:
      "Además de un turismo, el permiso B autoriza furgonetas ligeras de hasta 3.500 kg de masa máxima autorizada (MMA) y 8 pasajeros más el conductor. También cubre ciclomotores, triciclos y cuatriciclos, remolques dentro de unos límites, y en España motocicletas tipo A1 de hasta 125 cc si tu B tiene más de tres años.",
    primaryCta: { href: "/practice", label: "Practicar preguntas del permiso B" },
    secondaryCta: {
      href: "/resumen-teorico-permiso-b",
      label: "Ver resumen teórico",
    },
    showExamFacts: false,
    explanation: {
      heading: "La respuesta corta",
      paragraphs: [
        "Como norma general, el permiso B sirve para automóviles de hasta 3.500 kg de MMA diseñados para no más de 8 pasajeros además del conductor. Eso incluye el turismo habitual y muchas furgonetas ligeras; no cualquier furgón.",
        "No es un permiso de moto ni de camión. Los ciclomotores sí entran. Las motocicletas de hasta 125 cc solo en España y solo si el B lleva más de tres años. Los remolques no se resuelven con «hasta 4.250 kg»: hay que mirar la MMA del remolque, la del conjunto y si hace falta una autorización extra o el B+E.",
      ],
    },
    practiceHeading: "Cómo comprobarlo en el teórico",
    practiceBullets: [
      "En el examen salen MMA, número de plazas, ciclomotor frente a moto de 125 cc y remolques.",
      "Practica primero el tema de definiciones y tipos de vehículo; luego un simulacro completo.",
      "Esta página resume la norma vigente; las preguntas tipo examen te obligan a aplicar el matiz.",
    ],
    bodySections: [
      {
        heading: "Turismos, furgonetas y pasajeros",
        paragraphs: [
          "El Reglamento General de Conductores autoriza con el permiso B automóviles cuya MMA no exceda de 3.500 kg y que estén diseñados y construidos para el transporte de no más de 8 pasajeros además del conductor. Son 9 plazas en total, conductor incluido.",
          "Una furgoneta entra si cumple esos dos límites. Si la MMA supera 3.500 kg o está diseñada para más de 8 pasajeros además del conductor, el B no basta: hacen falta permisos como C1, C, D1 o D, según el caso. Mira siempre la ficha técnica, no el tamaño aparente.",
        ],
      },
      {
        heading: "Ciclomotores y motos de 125 cc",
        paragraphs: [
          "No son lo mismo. Un ciclomotor (categoría AM) es, en esencia, un vehículo de hasta 50 cc de dos o tres ruedas, o un cuatriciclo ligero. El permiso B autoriza a conducir ciclomotores.",
          "Una motocicleta de la clase A1 es otra categoría: hasta 125 cm³, potencia máxima de 11 kW y relación potencia/peso máxima de 0,1 kW/kg. El B no es un permiso de moto. En España, si tu B está en vigor y tiene más de tres años de antigüedad, puedes conducir esas motocicletas A1 solo dentro del territorio nacional. Si el B tiene adaptaciones o restricciones, Tráfico debe anotarlas antes en el permiso.",
          "Esa equivalencia no te convierte en titular del A1 ni vale, por sí sola, para circular fuera de España. Motos más potentes siguen exigiendo A2 o A.",
        ],
      },
      {
        heading: "Triciclos, cuatriciclos y edad",
        paragraphs: [
          "El permiso B también autoriza triciclos y cuatriciclos de motor, además de vehículos para personas de movilidad reducida.",
          "Hasta los 21 años cumplidos, el B no autoriza a conducir triciclos de motor cuya potencia máxima exceda de 15 kW. A partir de esa edad, esa limitación de potencia deja de aplicar para el B.",
        ],
      },
      {
        heading: "Remolques: B, código 96 y B+E",
        paragraphs: [
          "Con el B puedes llevar enganchado un remolque cuya MMA no exceda de 750 kg.",
          "Si el remolque supera 750 kg, el conjunto (vehículo + remolque) puede seguir estando cubierto por el B mientras la MMA del conjunto no exceda de 4.250 kg. Eso no significa que cualquier conjunto de 4.250 kg se conduzca igual: cuando el remolque supera 750 kg y el conjunto pasa de 3.500 kg, el reglamento exige una prueba de aptitudes y comportamientos o una formación específica. En el permiso suele figurar el código armonizado 96 (a menudo llamado B96).",
          "El permiso B+E es otra autorización: conjuntos formados por un vehículo del B y un remolque o semirremolque cuya MMA no exceda de 3.500 kg. Un remolque de 3.500 kg no entra en el B ni en el código 96. El permiso autoriza a conducir; no sustituye las normas de homologación del conjunto ni los límites de las fichas técnicas del vehículo y del remolque.",
        ],
      },
      {
        heading: "Furgonetas de combustibles alternativos",
        paragraphs: [
          "Hay una excepción nacional, no un atajo general. Con un B de más de dos años puedes conducir en España, sin remolque, automóviles de mercancías impulsados por combustibles alternativos con MMA superior a 3.500 kg y hasta 4.250 kg, solo si se cumplen todas estas condiciones a la vez:",
        ],
        bullets: [
          "El exceso sobre 3.500 kg proviene exclusivamente de la mayor masa del sistema de propulsión respecto a un vehículo equivalente con motor convencional.",
          "No aumenta la capacidad de carga respecto a ese mismo vehículo equivalente.",
          "Los combustibles alternativos son los definidos en el anexo IX del Reglamento General de Vehículos.",
          "La autorización vale dentro del territorio nacional, no es un permiso C1.",
        ],
      },
      {
        heading: "Qué no cubre el permiso B",
        bullets: [
          "Motocicletas A2 o A, ni motos A1 fuera de España o con un B de tres años o menos.",
          "Camiones y furgones por encima de 3.500 kg de MMA, salvo la excepción de combustibles alternativos.",
          "Autobuses y vehículos diseñados para más de 8 pasajeros además del conductor.",
          "Remolques o semirremolques de hasta 3.500 kg de MMA cuando el conjunto no cabe en el B ni en el código 96: para eso está el B+E.",
        ],
      },
      adjacentPermitsSection,
    ],
    relatedPages: [
      { slug: "permiso-b", label: "Permiso B" },
      { slug: "resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { slug: "preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
    ],
    officialSources: [
      {
        label: "DGT: clases de permisos de conducir",
        href: "https://www.dgt.es/nuestros-servicios/permisos-de-conducir/clases-de-permisos-de-conducir/index.html",
      },
      {
        label: "DGT: información para circular en moto",
        href: "https://www.dgt.es/muevete-con-seguridad/viaja-seguro/en-moto/index.html",
      },
      {
        label: "BOE: Reglamento General de Conductores (texto consolidado)",
        href: "https://www.boe.es/buscar/act.php?id=BOE-A-2009-9481",
      },
    ],
    inContextCta: {
      href: "/temas/definiciones",
      label: "Practicar preguntas sobre tipos de vehículos",
    },
    inContextCtaNote:
      "Abre una sesión de 10 preguntas del tema Definiciones: tipos de vehículo, plazas y conceptos que suelen salir en el teórico.",
    faqs: [
      {
        question: "¿Qué vehículos puedo conducir con el permiso B, además de turismos?",
        answer:
          "Furgonetas ligeras de hasta 3.500 kg de MMA y 8 pasajeros más el conductor, ciclomotores, triciclos y cuatriciclos de motor, remolques dentro de los límites del B o del B+E, y en España motocicletas A1 de hasta 125 cc si el B tiene más de tres años.",
      },
      {
        question: "¿Puedo conducir moto con el permiso B?",
        answer:
          "Ciclomotores, sí. Motocicletas A1 de hasta 125 cc, 11 kW y 0,1 kW/kg, solo en España y solo si tu B está en vigor y tiene más de tres años. Motos más potentes requieren A2 o A.",
      },
      {
        question: "¿Puedo conducir una furgoneta con el permiso B?",
        answer:
          "Sí, si su MMA no supera 3.500 kg y está diseñada para no más de 8 pasajeros además del conductor. Por encima de esa MMA hace falta otro permiso, salvo la excepción nacional de mercancías con combustibles alternativos hasta 4.250 kg.",
      },
      {
        question: "¿El permiso B llega hasta 4.250 kg con remolque?",
        answer:
          "El B cubre un remolque de hasta 750 kg y, si el remolque supera 750 kg, conjuntos de hasta 4.250 kg. Si además el conjunto pasa de 3.500 kg, hace falta el código 96. El B+E cubre un remolque o semirremolque de hasta 3.500 kg de MMA; no sustituye a la ficha técnica ni a la homologación del conjunto.",
      },
      {
        question: "¿Cero Fallos prepara otros permisos?",
        answer: "No. Cero Fallos se centra en practicar el teórico del permiso B.",
      },
    ],
    disclaimer:
      "La normativa puede cambiar. Esta página es una ayuda de estudio y no sustituye el texto oficial de la DGT o del BOE. Cero Fallos no está afiliado a la DGT.",
    sitemapPriority: 0.75,
  },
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
      "Elige un tema y abre una sesión de 10 preguntas filtradas de ese bloque, o practica 10 preguntas mezcladas ahora.",
    primaryCta: { href: "/practice", label: "Practicar 10 preguntas ahora" },
    secondaryCta: { href: "/temas", label: "Elegir un tema" },
    explanation: {
      heading: "Preguntas por bloques del teórico",
      paragraphs: [
        "El examen mezcla temas: señales, prioridad, velocidades, maniobras, luces, seguridad vial y documentación, entre otros. Cada enlace de tema abre una práctica de 10 preguntas de ese bloque, con corrección al momento. Cuando un bloque te salga más flojo, vuelve a él antes del simulacro completo.",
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
      "Repasa los temas clave del teórico del permiso B y comprueba lo que recuerdas con preguntas tipo examen, gratis y sin registro.",
    h1: "Resumen teórico permiso B",
    heroSubcopy:
      "Un repaso de los bloques que más salen en el teórico, con la distinción que suele pillar en cada uno. Al final puedes comprobarlo con una pregunta tipo examen de cada bloque: gratis, sin registro y con la explicación y la fuente de cada respuesta.",
    primaryCta: { href: "/temas", label: "Practicar por temas" },
    secondaryCta: { href: "/test", label: "Hacer un simulacro de 30 preguntas" },
    footerHeading: "¿Listo para comprobar lo que recuerdas?",
    footerSubcopy:
      "Empieza por el tema que más te cueste o haz un simulacro de 30 preguntas, 30 minutos y máximo 3 fallos.",
    explanation: {
      heading: "Para repasar antes del examen",
      paragraphs: [
        "Este resumen no sustituye practicar con preguntas. Sirve para ubicar cada bloque y recordar la distinción que suele decidir si aciertas o fallas. Cada apartado enlaza a una práctica centrada en ese tema.",
        "Si solo tienes unos minutos, elige un tema. Si quieres medir el nivel real, el simulacro no enseña la respuesta hasta terminar.",
      ],
    },
    practiceHeading: "Cómo practicar gratis y sin registro",
    practiceBullets: [
      "Todas las prácticas son gratuitas y no piden cuenta ni correo: abres la página y respondes.",
      "En las prácticas por tema y en la prueba de esta página, cada respuesta se corrige al momento, con una explicación breve y la norma o el material de la DGT en que se basa.",
      "Tests por tema y páginas de práctica centradas en una duda concreta, como las glorietas o la distancia de seguridad.",
      "Simulacros completos con las condiciones del examen: como en el examen real, la corrección llega al final, no después de cada respuesta.",
    ],
    bodySections: [
      {
        heading: "Tres distinciones que conviene clavar",
        bullets: [
          "Señal temporal de obras frente a señal permanente: si hay conflicto, manda la que ordena la situación actual de la vía, no la que «siempre estuvo ahí».",
          "Prioridad a la derecha solo rige cuando no hay señal, semáforo ni agente. En una glorieta, quien ya circula dentro tiene preferencia aunque te llegue por la derecha.",
          "El permiso de conducir es de la persona. El permiso de circulación, la ITV y el seguro obligatorio son del vehículo. Mezclarlos es un fallo típico.",
        ],
      },
    ],
    relatedPages: [
      { slug: "preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
      { slug: "examen-teorico-permiso-b", label: "Examen teórico permiso B" },
    ],
    summarySections: [
      {
        title: "Señales",
        topicId: "senales",
        miniTestQuestionId: "own-batch-003-senales-002",
        bullets: [
          "Reconoce señales de prohibición, obligación, peligro e indicación.",
          "Presta atención a semáforos, marcas viales y señales temporales.",
          "Si dos indicaciones chocan, el orden es: agentes, señalización circunstancial (obras, balizamiento), semáforos, señales verticales y marcas viales.",
        ],
        trap: "Un semáforo en ámbar intermitente obliga a extremar la precaución y, en su caso, ceder el paso, pero no exime de cumplir otras señales que obliguen a detenerse, como un STOP. Si el semáforo está apagado, mandan las señales verticales y las normas generales de prioridad.",
        studyLinks: [{ href: "/test-senales", label: "Test de señales" }],
      },
      {
        title: "Prioridad",
        topicId: "prioridad",
        miniTestQuestionId: "own-batch-002-prioridad-002",
        bullets: [
          "En intersecciones sin señalizar, rige la prioridad a la derecha.",
          "En glorietas, quien circula dentro tiene preferencia salvo señal en contra.",
          "Peatones, ciclistas y vehículos prioritarios tienen normas específicas.",
        ],
        trap: "Si hay stop, ceda el paso, semáforo o agente, la prioridad a la derecha no se aplica. La señal escrita gana a la costumbre.",
        studyLinks: [
          { href: "/prioridad-rotondas", label: "Prioridad en rotondas y glorietas" },
          { href: "/test-prioridad", label: "Test de prioridad" },
        ],
      },
      {
        title: "Velocidad y distancias",
        topicId: "velocidad-distancias",
        miniTestQuestionId: "own-batch-003-velocidad-distancias-009",
        bullets: [
          "Respeta límites genéricos y los de señalización específica.",
          "Adapta la velocidad a visibilidad, tráfico y estado de la vía.",
          "Mantén distancia de seguridad suficiente para frenar a tiempo.",
        ],
        trap: "El límite genérico de la vía no vale si hay una señal más restrictiva. La distancia de seguridad no es una cifra fija: depende de la velocidad y de las condiciones.",
        studyLinks: [
          { href: "/distancia-seguridad", label: "Distancia de seguridad" },
          { href: "/velocidad-maxima-via-urbana", label: "Velocidad máxima en vía urbana" },
          { href: "/test-velocidad", label: "Test de velocidad" },
        ],
      },
      {
        title: "Maniobras",
        topicId: "maniobras",
        miniTestQuestionId: "own-batch-007-maniobras-001",
        bullets: [
          "Señaliza incorporaciones, cambios de carril y giros con antelación.",
          "Adelanta solo cuando sea seguro y esté permitido.",
          "La marcha atrás y el cambio de sentido tienen restricciones concretas.",
        ],
        trap: "Poder adelantar no es lo mismo que estar permitido. En curvas y cambios de rasante sin visibilidad suficiente está prohibido, salvo que los dos sentidos estén claramente delimitados y puedas adelantar sin invadir el carril contrario. Una señal de prohibición o una línea continua también lo impiden aunque «quepa», con excepciones concretas como adelantar a un ciclista cuando es seguro.",
        studyLinks: [{ href: "/test-maniobras", label: "Test de maniobras" }],
      },
      {
        title: "Luces",
        topicId: "luces",
        miniTestQuestionId: "own-batch-004-luces-002",
        bullets: [
          "Usa luces de cruce o carretera según visibilidad y tipo de vía.",
          "Con lluvia, niebla o poca visibilidad activa el alumbrado obligatorio.",
          "Las luces de emergencia solo en situaciones permitidas.",
        ],
        trap: "La luz de carretera (largas) no se usa si puedes deslumbrar. Antiniebla delantera y trasera no son intercambiables ni se encienden «por si acaso»: la trasera solo con condiciones especialmente desfavorables.",
        studyLinks: [
          { href: "/luces-de-cruce-cuando-usarlas", label: "Luces de cruce: cuándo usarlas" },
          { href: "/test-luces", label: "Test de luces" },
        ],
      },
      {
        title: "Conductor",
        topicId: "estado-conductor",
        miniTestQuestionId: "own-batch-002-estado-conductor-002",
        bullets: [
          "Alcohol, drogas y ciertos medicamentos afectan la conducción.",
          "Fatiga y distracciones aumentan el riesgo de error.",
          "Conducir implica estar en condiciones físicas y mentales adecuadas.",
        ],
        trap: "La tasa máxima de alcohol no es la misma para todos: con carácter general es 0,25 mg/l en aire espirado, y los conductores con menos de dos años de permiso y los profesionales tienen 0,15 mg/l.",
      },
      {
        title: "Seguridad",
        topicId: "seguridad",
        miniTestQuestionId: "own-batch-002-seguridad-004",
        bullets: [
          "Cinturón y sistemas de retención infantil son obligatorios.",
          "Revisa neumáticos, frenos y elementos básicos del vehículo.",
          "Anticipa riesgos: observa espejos, puntos ciegos y entorno.",
        ],
        trap: "El cinturón también es obligatorio en los asientos traseros, en ciudad y en carretera. En moto o ciclomotor el casco no se sustituye por el cinturón.",
        studyLinks: [{ href: "/test-seguridad-vial", label: "Test de seguridad vial" }],
      },
      {
        title: "Documentación",
        topicId: "documentacion",
        miniTestQuestionId: "own-batch-008-documentacion-011",
        bullets: [
          "Lleva el permiso de conducir, el permiso de circulación y la tarjeta ITV en vigor.",
          "Dentro de España, el permiso de conducir y el de circulación en la app miDGT valen igual que en papel. Si viajas fuera, lleva los documentos físicos.",
          "El seguro obligatorio debe estar vigente, aunque no hace falta llevar la póliza en el coche.",
        ],
        trap: "El permiso de circulación identifica el vehículo, no a quien conduce. El permiso de conducir identifica a la persona.",
      },
    ],
    miniTest: {
      heading: "Comprueba lo que has repasado",
      intro:
        "Una pregunta de cada bloque, sacadas de las mismas prácticas de la web. Al responder ves al momento si aciertas, por qué y en qué norma se basa la respuesta. Gratis y sin registro.",
      resultHref: "/temas",
      resultLabel: "Practicar por temas",
    },
    reviewedAt: RESUMEN_REVIEWED_AT,
    analyticsPageType: "guide",
    officialSources: [
      {
        label:
          "Reglamento General de Circulación (RD 1428/2003), texto consolidado en el BOE: señales (art. 133 y anexo I, apartado 4.2), prioridad (arts. 56 y 57), distancias (art. 54), adelantamientos (arts. 87 y 88), alumbrado (arts. 100 y 106), alcohol (art. 20) y cinturón (art. 117)",
        href: "https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514",
      },
      {
        label:
          "Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial (RDL 6/2015), texto consolidado en el BOE",
        href: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722",
      },
      {
        label: "DGT: qué documentación debes llevar en tu vehículo",
        href: "https://www.dgt.es/nuestros-servicios/tu-vehiculo/documentacion-de-un-vehiculo/que-documentacion-debes-llevar-en-tu-vehiculo/",
      },
      {
        label: "DGT: teórica abreviada del permiso B en lectura fácil (PDF)",
        href: "https://www.dgt.es/export/sites/web-DGT/.galleries/downloads/nuestros_servicios/permisos-de-conducir/Accesibilidad/TeoricaAbreviada_LecturaFacil_2023-12_Interactivo.pdf",
      },
    ],
    faqs: [
      {
        question: "¿Este resumen basta para aprobar?",
        answer: "No por sí solo. Es un mapa de temas; lo que más ayuda es practicar preguntas y hacer simulacros.",
      },
      {
        question: "¿Puedo practicar cada tema del resumen?",
        answer:
          "Sí, gratis y sin registro. Cada bloque enlaza a su test por tema y, cuando existe, a una práctica centrada en la duda más habitual de ese bloque.",
      },
      {
        question: "¿Está actualizado con la normativa?",
        answer: `Revisamos este resumen el ${formatReviewDate(RESUMEN_REVIEWED_AT)} con el texto consolidado del Reglamento General de Circulación y la Ley de Tráfico publicados en el BOE, y con las páginas de la DGT enlazadas en «Fuentes oficiales». Si una norma cambia, manda el texto oficial.`,
      },
    ],
    disclaimer:
      "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT.",
    sitemapPriority: 0.75,
  },
  {
    slug: "examen-teorico-por-libre",
    title: "Examen teórico por libre: cómo presentarte sin autoescuela | Cero Fallos",
    description:
      "Requisitos, tasa, solicitud a la DGT y cómo es el examen teórico del permiso B si te presentas por libre. Con fuentes oficiales y práctica gratis.",
    h1: "Examen teórico por libre: cómo presentarte sin autoescuela",
    heroSubcopy:
      "Sí, puedes presentarte al examen teórico del permiso B sin matricularte en una autoescuela: lo pides tú a la DGT, pagas la tasa y llevas un informe médico de aptitud. Aquí tienes los pasos oficiales, lo que cuesta y cómo prepararlo con práctica gratuita.",
    primaryCta: { href: "/test", label: "Hacer un simulacro gratis" },
    secondaryCta: { href: "/temas", label: "Practicar por temas" },
    footerHeading: "Prepara el teórico por tu cuenta, gratis",
    footerSubcopy:
      "Practica por temas con corrección al momento y mide tu nivel con simulacros que corrigen al final, como el examen. Sin registro.",
    explanation: {
      heading: "Lo que cubre esta guía",
      paragraphs: [
        "Esta guía trata solo del examen teórico (la prueba de control de conocimientos). El teórico puedes solicitarlo y prepararlo por tu cuenta. El examen práctico es distinto: para presentarte a la prueba de circulación necesitas, como norma general, haber hecho la formación en una autoescuela autorizada. Lo explicamos más abajo.",
        `Los datos están comprobados con la sede de la DGT y con el texto consolidado del Reglamento General de Conductores en el BOE. Comprobamos el contenido por última vez el ${formatReviewDate(POR_LIBRE_REVIEWED_AT)}. Si algo cambia, manda la fuente oficial.`,
      ],
    },
    practiceHeading: "En resumen",
    practiceBullets: [
      `Tasa: la 2.1 de la DGT, ${DGT_TASA_2_1_EUR} € en 2026. Da derecho a dos convocatorias, que se gastan tanto en el teórico como en el práctico.`,
      "Informe de aptitud psicofísica de un Centro de Reconocimiento de Conductores, válido 90 días.",
      "Solicitud a la Jefatura Provincial de Tráfico, en persona con cita previa o en línea por el Registro Electrónico.",
      "El aprobado del teórico vale dos años, contados desde el día siguiente a aquel en que te declaran apto.",
    ],
    bodySections: [
      {
        heading: "Requisitos para presentarte",
        bullets: [
          "Edad: 18 años para el permiso B. Puedes hacer la primera convocatoria del teórico hasta tres meses antes de cumplirlos.",
          "Tener tu residencia normal en España. Si eres extranjero y estás en España por estudios, debes acreditar una estancia de al menos seis meses.",
          "No estar privado del derecho a conducir por resolución judicial o administrativa.",
          "Ser apto en el reconocimiento psicofísico para la clase de permiso que pides.",
          "No ser titular de un permiso expedido en otro país de la Unión Europea o del Espacio Económico Europeo.",
        ],
      },
      {
        heading: "Paso a paso para solicitar el examen",
        ordered: true,
        bullets: [
          "Pide el informe de aptitud psicofísica en un Centro de Reconocimiento de Conductores. Indica que es para el permiso B. Es válido 90 días, así que presenta la solicitud antes de que caduque.",
          `Paga la tasa 2.1 (${DGT_TASA_2_1_EUR} €) en la sede electrónica de la DGT, o en la propia oficina si vas en persona.`,
          "Rellena el impreso oficial de solicitud de pruebas de aptitud. Con tu firma declaras que no estás privado del derecho a conducir.",
          "Preséntala en la Jefatura u Oficina de Tráfico con cita previa y tu documento de identidad original, o en línea por el Registro Electrónico de la DGT con DNI electrónico, certificado o Cl@ve, adjuntando la documentación.",
          "Espera la citación. No eliges la fecha en la solicitud: la DGT te comunica la convocatoria al resolverla. Si no te presentas sin causa justificada, pierdes esa convocatoria.",
        ],
        officialLink: {
          label: "Trámite oficial: solicitud de examen teórico por libre (sede de la DGT)",
          href: DGT_EXAM_APPLICATION_URL,
        },
      },
      {
        heading: "Cuánto cuesta presentarse por libre",
        paragraphs: [
          `El coste oficial es la tasa 2.1 de la DGT: ${DGT_TASA_2_1_EUR} € en 2026. La tasa da derecho a dos convocatorias, y los suspensos se suman entre pruebas: si suspendes dos veces, ya sea dos veces el teórico o una el teórico y otra el práctico, tienes que hacer una nueva solicitud y pagar otra tasa. Además pagas el informe médico, cuyo precio fija cada centro de reconocimiento.`,
          "Los importes de las tasas de la DGT pueden cambiar, así que comprueba el importe en la sede antes de pagar.",
        ],
      },
      {
        heading: "Cómo es el examen teórico",
        paragraphs: [
          "Es un test que, con carácter general, se hace por ordenador, en el centro de exámenes que fija tu Jefatura Provincial de Tráfico. El Reglamento General de Conductores establece un minuto por pregunta y un máximo de errores del 10 % de las preguntas. El examen del permiso B tiene 30 preguntas con tres opciones de respuesta, así que dispones de 30 minutos y apruebas con 3 fallos como máximo.",
          "El Reglamento permite que algunas preguntas vayan precedidas de un vídeo sobre situaciones de tráfico, con más tiempo en ese caso. La DGT anunció en octubre de 2025 que incorporaría estos vídeos al examen teórico. No hemos encontrado confirmación oficial de que ya se usen en todos los centros, así que comprueba el formato vigente en la DGT cuando te presentes.",
        ],
        officialLink: {
          label: "DGT: «Examen teórico: la importancia de conocer el riesgo» (anuncio de los vídeos)",
          href: DGT_RISK_VIDEO_NEWS_URL,
        },
      },
      {
        heading: "Después de aprobar: el teórico y el práctico no son lo mismo",
        paragraphs: [
          "El apto del teórico tiene una vigencia de dos años, contados desde el día siguiente a aquel en que te declaran apto. En ese plazo tienes que aprobar el práctico; si no, tendrás que repetir las pruebas.",
          "El práctico funciona de otra forma. El Reglamento General de Conductores establece que el aprendizaje de la conducción se hace en escuelas de conductores autorizadas y que no se admite a la prueba de circulación a quien no haya hecho así su formación, salvo excepciones concretas (por ejemplo, haber tenido antes un permiso equivalente). En la prueba, al doble mando va un profesor. Consulta la página de la DGT sobre el examen práctico antes de organizarlo.",
        ],
      },
      {
        heading: "Del teórico por libre a la autoescuela: el traslado de expediente",
        paragraphs: [
          "Para hacer las prácticas y el examen práctico con una autoescuela, tu expediente tiene que pasar de la modalidad libre a esa autoescuela. Ese cambio es un traslado de expediente y hace falta aunque la autoescuela esté en tu misma provincia.",
          `Se pide a la DGT, en persona con cita previa o en línea, con el impreso oficial y la tasa 4.1 (${DGT_TASA_4_1_EUR} €). Solo se puede trasladar un expediente que no haya caducado y que no tenga un examen asignado pendiente; si ya tienes fecha, primero hay que anular esa citación.`,
          "Con el traslado conservas las convocatorias que te queden, sin volver a pagar la tasa 2.1, y no necesitas un nuevo informe médico: sigue valiendo el que consta en tu expediente.",
          "Si ya has agotado las dos convocatorias, no hay nada que trasladar: el expediente se cierra, la autoescuela abre uno nuevo y tienes que volver a solicitar el examen y pagar las tasas.",
        ],
        officialLink: {
          label: "DGT: traslado de expediente",
          href: DGT_FILE_TRANSFER_URL,
        },
      },
      {
        heading: "Cómo prepararlo por tu cuenta",
        bullets: [
          "Repasa los bloques clave con el resumen teórico y practica cada tema con corrección al momento. Así ves en qué fallas y por qué.",
          "Cuando aciertes con soltura, haz simulacros de 30 preguntas y 30 minutos. Como en el examen, corrigen al final.",
          "Repasa tus fallos antes del siguiente simulacro y usa también los test de examen que publica la DGT.",
          "Preséntate cuando apruebes los simulacros con margen de forma constante, no solo una vez.",
        ],
      },
      {
        heading: "Errores frecuentes",
        bullets: [
          "Dejar caducar el informe médico antes de presentar la solicitud.",
          "Pensar que la tasa cubre exámenes ilimitados: cubre dos convocatorias, sumando teórico y práctico.",
          "No acudir a la convocatoria sin justificarlo, que supone perderla.",
          "Dar por hecho que, aprobado el teórico por libre, puedes hacer el práctico sin formación en autoescuela.",
        ],
      },
    ],
    inContextCta: { href: "/resumen-teorico-permiso-b", label: "Leer el resumen teórico del permiso B" },
    inContextCtaNote:
      "Para empezar a estudiar, el resumen recorre los bloques que más salen en el examen y termina con una prueba corta gratuita.",
    relatedPages: [
      { slug: "resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { slug: "examen-teorico-permiso-b", label: "Examen teórico permiso B" },
    ],
    reviewedAt: POR_LIBRE_REVIEWED_AT,
    analyticsPageType: "guide",
    officialSources: [
      {
        label: "DGT, sede electrónica: solicitud de examen teórico por libre (documentación, tasa 2.1, presentación en persona o en línea)",
        href: DGT_EXAM_APPLICATION_URL,
      },
      {
        label: "DGT, sede electrónica: asistente para el pago de tasas",
        href: "https://sede.dgt.gob.es/es/asistentes/asistente-tasas/",
      },
      {
        label: "DGT: requisitos, preparación y presentación a examen",
        href: "https://www.dgt.es/nuestros-servicios/permisos-de-conducir/obtener-un-nuevo-permiso-de-conducir/requisitos-preparacion-y-presentacion-a-examen/",
      },
      {
        label: "DGT: Centros de Reconocimiento de Conductores",
        href: "https://www.dgt.es/conoce-la-dgt/con-quien-trabajamos/centros-reconocimiento-conductores/",
      },
      {
        label: "DGT: examen práctico en vías abiertas",
        href: "https://www.dgt.es/nuestros-servicios/permisos-de-conducir/obtener-un-nuevo-permiso-de-conducir/examen-practico/index.html",
      },
      {
        label: "DGT: traslado de expediente (de libre a autoescuela, convocatorias e informe médico)",
        href: DGT_FILE_TRANSFER_URL,
      },
      {
        label: "DGT, sede electrónica: traslado de expediente de examen (tasa 4.1 y documentación)",
        href: "https://sede.dgt.gob.es/es/permisos-de-conducir/examenes-y-pruebas/traslado-de-expediente-de-examen/",
      },
      {
        label: "DGT: «Examen teórico: la importancia de conocer el riesgo» (octubre de 2025)",
        href: DGT_RISK_VIDEO_NEWS_URL,
      },
      {
        label:
          "Reglamento General de Conductores (RD 818/2009), texto consolidado en el BOE: requisitos (art. 7), enseñanza en autoescuela (art. 41), convocatorias (art. 51), vigencia del apto (art. 53) y preguntas, tiempo y calificación (anexo VI)",
        href: "https://www.boe.es/buscar/act.php?id=BOE-A-2009-9481",
      },
    ],
    faqs: [
      {
        question: "¿Puedo hacer el teórico por libre y el práctico con autoescuela?",
        answer:
          `Sí. El teórico puedes solicitarlo y prepararlo por tu cuenta. Para la prueba práctica de circulación, el Reglamento General de Conductores exige como norma general haber hecho la formación en una autoescuela autorizada. Para pasar tu expediente a la autoescuela, aunque esté en tu provincia, hay que pedir un traslado de expediente (tasa 4.1, ${DGT_TASA_4_1_EUR} €); conservas las convocatorias que te queden.`,
      },
      {
        question: "¿Cuánto cuesta el examen teórico por libre?",
        answer: `La tasa 2.1 de la DGT, ${DGT_TASA_2_1_EUR} € en 2026, que da derecho a dos convocatorias entre teórico y práctico, más el informe médico del centro de reconocimiento.`,
      },
      {
        question: "¿Puedo elegir la fecha del examen?",
        answer:
          "No en la solicitud. La DGT te comunica la citación al resolverla. Si no puedes acudir por una causa justificada, consulta en la DGT cómo anular la convocatoria.",
      },
      {
        question: "¿Cuánto tiempo vale el teórico aprobado?",
        answer: "Dos años, contados desde el día siguiente a aquel en que te declaran apto. En ese plazo tienes que aprobar el práctico.",
      },
      {
        question: "¿Necesito registrarme para practicar en Cero Fallos?",
        answer:
          "No. Los tests por tema, la práctica rápida y los simulacros son gratuitos y no piden cuenta ni correo.",
      },
    ],
    disclaimer:
      "Cero Fallos no es una web oficial de la DGT ni está afiliada a la DGT. Esta guía no es asesoramiento jurídico: ante cualquier duda, consulta la sede de la DGT.",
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
    ...buildShareMetadata({ title: config.title, description: config.description, path }),
  };
}
