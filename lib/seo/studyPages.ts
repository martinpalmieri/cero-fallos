import type { Metadata } from "next";
import type { Question, TopicId } from "@/lib/questions/schema";

export type StudyPageKind = "topic" | "question";

export type StudyLink = {
  href: string;
  label: string;
};

export type StudyPageConfig = {
  slug: string;
  kind: StudyPageKind;
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
  topicId: TopicId;
  match?: (question: Question) => boolean;
  miniCount: number;
  topicPracticeHref: string;
  topicPracticeLabel: string;
  related: StudyLink[];
  sitemapPriority: number;
};

const topicPractice = (topicId: string, label: string): Pick<
  StudyPageConfig,
  "topicPracticeHref" | "topicPracticeLabel"
> => ({
  topicPracticeHref: `/temas/${topicId}`,
  topicPracticeLabel: label,
});

export const STUDY_PAGES: StudyPageConfig[] = [
  {
    slug: "test-senales",
    kind: "topic",
    title: "Test de señales de tráfico para el permiso B | Cero Fallos",
    description:
      "Practica señales verticales, semáforos, marcas viales y prioridad entre señales con corrección inmediata.",
    h1: "Test de señales de tráfico",
    intro:
      "Las señales se estudian mejor reconociéndolas en una pregunta, no memorizando una lista. Este test corto corrige al momento y explica la diferencia que suele decidir el fallo.",
    sections: [
      {
        heading: "Qué hay que distinguir",
        paragraphs: [
          "En el teórico importan tres cosas: qué obliga la señal, a quién se dirige y cuándo deja de valer. Una prohibición, una obligación y un fin de prohibición se parecen en el dibujo y no significan lo mismo.",
          "Si coinciden varias indicaciones, el orden práctico es: las órdenes de un agente, el semáforo, las señales verticales y, después, las marcas viales. Una marca en el suelo no anula un semáforo en rojo.",
        ],
      },
      {
        heading: "Cómo usar este test",
        paragraphs: [
          "Responde las preguntas de abajo. Cuando falles, lee la explicación antes de seguir: la trampa suele estar en un matiz (fin de prohibición, señal de obligación, o una marca que no manda sobre el semáforo).",
        ],
      },
    ],
    topicId: "senales",
    miniCount: 8,
    ...topicPractice("senales", "Practicar 10 preguntas de señales"),
    related: [
      { href: "/test-prioridad", label: "Test de prioridad" },
      { href: "/test-velocidad", label: "Test de velocidad" },
      { href: "/test-luces", label: "Test de luces" },
      { href: "/temas/senales", label: "Más preguntas de señales" },
    ],
    sitemapPriority: 0.8,
  },
  {
    slug: "test-prioridad",
    kind: "topic",
    title: "Test de prioridad en intersecciones y glorietas | Cero Fallos",
    description:
      "Practica prioridad en intersecciones, glorietas, pasos de peatones y vehículos prioritarios con explicación inmediata.",
    h1: "Test de prioridad",
    intro:
      "La prioridad no es «el de la derecha siempre». Depende de la señal, de quién ya está dentro de la glorieta y de si hay peatones o un vehículo en servicio de urgencia.",
    sections: [
      {
        heading: "La duda que más se repite",
        paragraphs: [
          "Sin señal que diga otra cosa, en una intersección manda la regla general de ceder al que viene por la derecha. Esa regla deja de aplicarse cuando hay semáforo, señal de stop o ceda el paso, o cuando una vía es preferente.",
          "En una glorieta, como norma general, tienen prioridad los vehículos que ya circulan por ella. Quien entra cede. Un paso de peatones o un vehículo prioritario en servicio cambian la decisión: hay que cederles el paso.",
        ],
      },
      {
        heading: "Cómo usar este test",
        paragraphs: [
          "Haz las preguntas siguientes y fíjate en si la explicación habla de señal, de glorieta o de peatones. Si mezclas esas tres situaciones, el fallo se repite en el simulacro.",
        ],
      },
    ],
    topicId: "prioridad",
    miniCount: 8,
    ...topicPractice("prioridad", "Practicar 10 preguntas de prioridad"),
    related: [
      { href: "/prioridad-rotondas", label: "Prioridad en rotondas" },
      { href: "/test-senales", label: "Test de señales" },
      { href: "/test-maniobras", label: "Test de maniobras" },
      { href: "/temas/prioridad", label: "Más preguntas de prioridad" },
    ],
    sitemapPriority: 0.8,
  },
  {
    slug: "test-velocidad",
    kind: "topic",
    title: "Test de velocidad y distancia de seguridad | Cero Fallos",
    description:
      "Practica límites, velocidad adecuada y distancia de seguridad para el teórico del permiso B.",
    h1: "Test de velocidad y distancias",
    intro:
      "El límite de la señal es el máximo, no la velocidad a la que hay que ir. El teórico pregunta las dos cosas: cuál es el límite y cuándo hay que ir más despacio.",
    sections: [
      {
        heading: "Límite y velocidad adecuada",
        paragraphs: [
          "En vía urbana el límite general cambia con la calle: 20 km/h si la acera y la calzada están al mismo nivel, 30 km/h con un solo carril por sentido y 50 km/h con dos o más carriles por sentido. Una señal concreta manda sobre ese límite general.",
          "Aunque el límite permita ir más rápido, la velocidad tiene que dejar reaccionar y frenar. Lluvia, noche, peatones o un vehículo delante obligan a bajar de ese máximo. La distancia de seguridad es la que te permite parar sin alcanzar al de delante.",
        ],
      },
      {
        heading: "Cómo usar este test",
        paragraphs: [
          "Responde el mini test y separa cada fallo: ¿era un límite general, una señal, o una distancia? Luego puedes seguir con el tema completo o medirte en un simulacro de 30 preguntas.",
        ],
      },
    ],
    topicId: "velocidad-distancias",
    miniCount: 8,
    ...topicPractice(
      "velocidad-distancias",
      "Practicar 10 preguntas de velocidad",
    ),
    related: [
      { href: "/velocidad-maxima-via-urbana", label: "Velocidad máxima en vía urbana" },
      { href: "/distancia-seguridad", label: "Distancia de seguridad" },
      { href: "/test-senales", label: "Test de señales" },
      { href: "/temas/velocidad-distancias", label: "Más preguntas de velocidad" },
    ],
    sitemapPriority: 0.8,
  },
  {
    slug: "test-luces",
    kind: "topic",
    title: "Test de alumbrado: cruce, carretera y antiniebla | Cero Fallos",
    description:
      "Practica cuándo usar las luces de cruce, carretera, posición y antiniebla en el teórico del permiso B.",
    h1: "Test de luces y alumbrado",
    intro:
      "Casi todos los fallos de alumbrado vienen de usar la luz equivocada: cruce cuando hace falta carretera, antiniebla sin niebla, o posición para circular.",
    sections: [
      {
        heading: "Qué luz toca",
        paragraphs: [
          "Las luces de cruce son las de circular de noche, en túneles y cuando no hay visibilidad suficiente. Las de carretera alumbran más lejos y hay que quitarlas en cuanto puedas deslumbrar. Las de posición sirven para ser visto parado o estacionado; no sustituyen al cruce mientras circulas.",
          "La antiniebla delantera es para niebla, lluvia o nieve intensas. La trasera, solo cuando la niebla es muy espesa. Llevarlas encendidas con buen tiempo deslumbra y no sustituye a las de cruce.",
        ],
      },
      {
        heading: "Cómo usar este test",
        paragraphs: [
          "En cada pregunta, di primero la situación (noche, túnel, niebla, vehículo parado) y luego la luz. Si dudas entre cruce y carretera, quédate con la que no deslumbra.",
        ],
      },
    ],
    topicId: "luces",
    miniCount: 8,
    ...topicPractice("luces", "Practicar 10 preguntas de luces"),
    related: [
      { href: "/luces-de-cruce-cuando-usarlas", label: "Cuándo usar las luces de cruce" },
      { href: "/test-velocidad", label: "Test de velocidad" },
      { href: "/test-seguridad-vial", label: "Test de seguridad vial" },
      { href: "/temas/luces", label: "Más preguntas de luces" },
    ],
    sitemapPriority: 0.8,
  },
  {
    slug: "test-maniobras",
    kind: "topic",
    title: "Test de maniobras: adelantamiento, giros y cambios de carril | Cero Fallos",
    description:
      "Practica adelantamientos, giros, cambios de carril y marcha atrás con la explicación de cada respuesta.",
    h1: "Test de maniobras",
    intro:
      "Una maniobra segura se decide antes de mover el volante: observar, señalizar y colocarse. El teórico suele preguntar el orden y el sitio donde esa maniobra no se puede hacer.",
    sections: [
      {
        heading: "Observar, señalizar, ejecutar",
        paragraphs: [
          "Cambiar de carril, girar o adelantar exige mirar (retrovisores y ángulo muerto), indicar la maniobra con tiempo y no empezar hasta que haya sitio. Señalizar no da prioridad: solo avisa.",
          "El adelantamiento es la maniobra con más excepciones. Importa el tipo de vía, la marca longitudinal, la visibilidad y a quién adelantas. Un ciclista o un peatón no se adelanta igual que un turismo en carretera.",
        ],
      },
      {
        heading: "Cómo usar este test",
        paragraphs: [
          "Haz estas preguntas fijándote en la maniobra concreta. Si fallas un adelantamiento, sigue con el tema completo antes de mezclarlo otra vez en un simulacro.",
        ],
      },
    ],
    topicId: "maniobras",
    miniCount: 8,
    ...topicPractice("maniobras", "Practicar 10 preguntas de maniobras"),
    related: [
      { href: "/test-prioridad", label: "Test de prioridad" },
      { href: "/test-velocidad", label: "Test de velocidad" },
      { href: "/test-senales", label: "Test de señales" },
      { href: "/temas/maniobras", label: "Más preguntas de maniobras" },
    ],
    sitemapPriority: 0.8,
  },
  {
    slug: "test-seguridad-vial",
    kind: "topic",
    title: "Test de seguridad vial: cinturón, casco y retención | Cero Fallos",
    description:
      "Practica cinturón, casco, sistemas de retención infantil y seguridad activa y pasiva del permiso B.",
    h1: "Test de seguridad vial",
    intro:
      "La seguridad vial del teórico mezcla lo que evita el accidente (activa) y lo que reduce el daño si ocurre (pasiva). Cinturón, casco y silla infantil entran en el segundo grupo, y las excepciones son justo lo que se pregunta.",
    sections: [
      {
        heading: "Activa y pasiva",
        paragraphs: [
          "Frenos, luces, neumáticos y una velocidad adecuada ayudan a que el golpe no llegue. Cinturón, airbag, casco y reposacabezas reducen las lesiones cuando el golpe ya está. El airbag no sustituye al cinturón.",
          "En un turismo, las personas ocupantes llevan cinturón en todos los asientos que lo tienen. Los menores usan el sistema de retención adecuado a su talla. En moto y ciclomotor, el casco es la protección básica. Las excepciones son pocas y concretas: no las des por hechas.",
        ],
      },
      {
        heading: "Cómo usar este test",
        paragraphs: [
          "Responde y, si fallas, quédate con quién debe llevar qué. Luego puedes practicar diez preguntas más del tema o pasar al simulacro completo.",
        ],
      },
    ],
    topicId: "seguridad",
    miniCount: 8,
    ...topicPractice("seguridad", "Practicar 10 preguntas de seguridad vial"),
    related: [
      { href: "/test-luces", label: "Test de luces" },
      { href: "/test-velocidad", label: "Test de velocidad" },
      { href: "/test-maniobras", label: "Test de maniobras" },
      { href: "/temas/seguridad", label: "Más preguntas de seguridad" },
    ],
    sitemapPriority: 0.8,
  },
  {
    slug: "velocidad-maxima-via-urbana",
    kind: "question",
    title: "Velocidad máxima en vía urbana | Cero Fallos",
    description:
      "Límites generales en ciudad: 20, 30 y 50 km/h, y cuándo una señal manda sobre ellos. Con preguntas para comprobarlo.",
    h1: "Velocidad máxima en vía urbana",
    intro:
      "En ciudad no hay un único límite de 50 km/h. El máximo general depende de cómo está hecha la calle, y una señal puede fijar otro.",
    sections: [
      {
        heading: "Los tres límites generales",
        paragraphs: [
          "20 km/h en vías con plataforma única, cuando la acera y la calzada están al mismo nivel. 30 km/h en vías de un solo carril por sentido. 50 km/h en vías de dos o más carriles por sentido.",
          "Esos números son el máximo genérico. Una señal de velocidad, una obra o el estado de la vía pueden obligar a ir más despacio. Ir al límite no es obligatorio: si hay peatones, lluvia o poco espacio, la velocidad adecuada es menor.",
        ],
      },
    ],
    topicId: "velocidad-distancias",
    match: (question) =>
      /urban|plataforma|carril por sentido/i.test(
        `${question.question} ${question.explanation}`,
      ),
    miniCount: 5,
    topicPracticeHref: "/test-velocidad",
    topicPracticeLabel: "Hacer el test de velocidad",
    related: [
      { href: "/distancia-seguridad", label: "Distancia de seguridad" },
      { href: "/test-velocidad", label: "Test de velocidad" },
      { href: "/temas/velocidad-distancias", label: "Practicar 10 preguntas de velocidad" },
      { href: "/test", label: "Hacer simulacro" },
    ],
    sitemapPriority: 0.7,
  },
  {
    slug: "prioridad-rotondas",
    kind: "question",
    title: "Prioridad en rotondas y glorietas | Cero Fallos",
    description:
      "Quién tiene prioridad al entrar en una glorieta, cuándo cambia una señal y cómo comprobarlo con preguntas.",
    h1: "Prioridad en rotondas",
    intro:
      "Dentro de una glorieta, la prioridad no es del que llega por la derecha. Como norma general, la tienen quienes ya están circulando por ella.",
    sections: [
      {
        heading: "Quién pasa primero",
        paragraphs: [
          "Quien va a entrar cede el paso a los vehículos que ya circulan dentro, salvo que una señal ordene otra cosa. Señalizar la salida no cambia esa prioridad: solo avisa.",
          "Si hay semáforo, stop o ceda el paso, manda esa señal y no la costumbre. Un peatón en un paso o un vehículo prioritario en servicio también obligan a ceder.",
        ],
      },
    ],
    topicId: "prioridad",
    match: (question) =>
      /glorieta/i.test(
        `${question.question} ${question.explanation} ${question.subtopic ?? ""}`,
      ),
    miniCount: 5,
    topicPracticeHref: "/test-prioridad",
    topicPracticeLabel: "Hacer el test de prioridad",
    related: [
      { href: "/test-prioridad", label: "Test de prioridad" },
      { href: "/test-maniobras", label: "Test de maniobras" },
      { href: "/temas/prioridad", label: "Practicar 10 preguntas de prioridad" },
      { href: "/test", label: "Hacer simulacro" },
    ],
    sitemapPriority: 0.7,
  },
  {
    slug: "distancia-seguridad",
    kind: "question",
    title: "Distancia de seguridad | Cero Fallos",
    description:
      "Qué distancia dejar con el vehículo de delante, la regla de los 2 segundos y cuándo hay que aumentarla.",
    h1: "Distancia de seguridad",
    intro:
      "La distancia de seguridad es el espacio que te permite frenar sin alcanzar al vehículo de delante si frena de pronto. No es un número fijo de metros para todas las velocidades.",
    sections: [
      {
        heading: "Cómo estimarla",
        paragraphs: [
          "Una regla práctica habitual es dejar al menos dos segundos respecto al de delante. Elige una referencia fija y cuenta. Si llegas antes de terminar la cuenta, vas demasiado cerca.",
          "Con lluvia, noche, viento, carga o fatiga ese margen se queda corto: hay que aumentarlo. El límite de la vía no autoriza a pegarse al coche de delante.",
        ],
      },
    ],
    topicId: "velocidad-distancias",
    match: (question) =>
      /distancia de seguridad/i.test(`${question.question} ${question.explanation}`),
    miniCount: 5,
    topicPracticeHref: "/test-velocidad",
    topicPracticeLabel: "Hacer el test de velocidad",
    related: [
      { href: "/velocidad-maxima-via-urbana", label: "Velocidad máxima en vía urbana" },
      { href: "/test-velocidad", label: "Test de velocidad" },
      { href: "/temas/velocidad-distancias", label: "Practicar 10 preguntas de velocidad" },
      { href: "/test", label: "Hacer simulacro" },
    ],
    sitemapPriority: 0.7,
  },
  {
    slug: "luces-de-cruce-cuando-usarlas",
    kind: "question",
    title: "Cuándo usar las luces de cruce | Cero Fallos",
    description:
      "Cuándo son obligatorias las luces de cruce: noche, túneles y visibilidad insuficiente. Con preguntas para comprobarlo.",
    h1: "Cuándo usar las luces de cruce",
    intro:
      "Las luces de cruce (cortas) son las que hay que llevar para circular de noche, dentro de un túnel y siempre que la visibilidad no sea suficiente.",
    sections: [
      {
        heading: "Cruce, carretera y posición",
        paragraphs: [
          "De noche se circula con cruce o con carretera. La carretera se quita en cuanto puedas deslumbrar a otros. En un túnel hacen falta al menos las de cruce, aunque el túnel esté iluminado.",
          "Las luces de posición no valen para circular: sirven para que te vean si estás parado. Las diurnas ayudan de día, pero de noche no sustituyen al cruce. La antiniebla tampoco lo sustituye cuando no hay niebla.",
        ],
      },
    ],
    topicId: "luces",
    match: (question) =>
      /cruce/i.test(`${question.question} ${question.explanation}`),
    miniCount: 5,
    topicPracticeHref: "/test-luces",
    topicPracticeLabel: "Hacer el test de luces",
    related: [
      { href: "/test-luces", label: "Test de luces" },
      { href: "/test-seguridad-vial", label: "Test de seguridad vial" },
      { href: "/temas/luces", label: "Practicar 10 preguntas de luces" },
      { href: "/test", label: "Hacer simulacro" },
    ],
    sitemapPriority: 0.7,
  },
];

const studyPageBySlug = new Map(STUDY_PAGES.map((page) => [page.slug, page]));

export function getStudyPage(slug: string): StudyPageConfig | undefined {
  return studyPageBySlug.get(slug);
}

export function getStudyPages(): StudyPageConfig[] {
  return STUDY_PAGES;
}

export function getStudyPageSlugs(): string[] {
  return STUDY_PAGES.map((page) => page.slug);
}

export function buildStudyPageMetadata(config: StudyPageConfig): Metadata {
  const path = `/${config.slug}`;
  return {
    title: { absolute: config.title },
    description: config.description,
    alternates: { canonical: path },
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
