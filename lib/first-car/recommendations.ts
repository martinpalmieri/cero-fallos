export type QuizBudget = "hasta-5000" | "5000-8000" | "8000-12000" | "mas-12000";
export type QuizUseCase = "ciudad" | "autovia" | "mixto" | "trabajo";
export type QuizConfidence = "empezando" | "defiendo" | "divertido";
export type QuizFuel = "igual" | "gasolina" | "diesel" | "hibrido";
export type QuizPriority = "fiabilidad" | "seguro" | "consumo" | "divertido";

export type QuizAnswers = {
  budget: QuizBudget;
  useCase: QuizUseCase;
  confidence: QuizConfidence;
  fuel: QuizFuel;
  priority: QuizPriority;
};

export type FirstCarProfile = {
  id: string;
  name: string;
  shortDescription: string;
  budgetRange: string;
  bestFor: string[];
  fuelNotes: string;
  whyItMakesSense: string;
  watchOutFor: string[];
  estimatedMonthlyCost: string;
  firstCarScore: number;
  scoreChips: string[];
  /** Internal tags for matching (not shown in UI). */
  tags: {
    budgets: QuizBudget[];
    useCases: QuizUseCase[];
    confidence: QuizConfidence[];
    fuels: ("gasolina" | "diesel" | "hibrido")[];
    priorities: QuizPriority[];
  };
};

export const FIRST_CAR_PROFILES: FirstCarProfile[] = [
  {
    id: "seat-ibiza",
    name: "Seat Ibiza",
    shortDescription:
      "Un clásico como primer coche en España: fácil de encontrar, tamaño razonable y mantenimiento conocido.",
    budgetRange: "6.000–12.000 €",
    bestFor: ["ciudad", "uso mixto", "primer coche práctico"],
    fuelNotes: "Gasolina en la mayoría de unidades de segunda mano; diésel en desplazamientos largos.",
    whyItMakesSense:
      "Hay muchas unidades en el mercado, piezas accesibles y es un tamaño cómodo para aprender sin sentirte perdido en aparcamientos.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Embrague",
      "Neumáticos",
      "ITV",
    ],
    estimatedMonthlyCost: "180–280 € entre seguro, combustible y mantenimiento",
    firstCarScore: 84,
    scoreChips: ["Fiable", "Fácil de aparcar", "Seguro razonable", "Mantenimiento conocido"],
    tags: {
      budgets: ["5000-8000", "8000-12000", "mas-12000"],
      useCases: ["ciudad", "mixto", "trabajo"],
      confidence: ["empezando", "defiendo"],
      fuels: ["gasolina", "diesel"],
      priorities: ["fiabilidad", "seguro", "consumo"],
    },
  },
  {
    id: "renault-clio",
    name: "Renault Clio",
    shortDescription:
      "Compacto, habitual en España y con buena relación entre precio de compra y coste de mantenimiento.",
    budgetRange: "5.000–10.000 €",
    bestFor: ["ciudad", "uso mixto", "presupuesto ajustado"],
    fuelNotes: "Gasolina recomendable para ciudad; revisa consumo real si es diésel antiguo.",
    whyItMakesSense:
      "Es fácil de maniobrar, tiene buena oferta de segunda mano y suele ser una opción sensata si buscas algo sencillo.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Embrague",
      "Luces y electrónica básica",
      "ITV",
    ],
    estimatedMonthlyCost: "170–260 € entre seguro, combustible y mantenimiento",
    firstCarScore: 82,
    scoreChips: ["Fiable", "Fácil de aparcar", "Bajo consumo en ciudad", "Mantenimiento conocido"],
    tags: {
      budgets: ["hasta-5000", "5000-8000", "8000-12000"],
      useCases: ["ciudad", "mixto", "trabajo"],
      confidence: ["empezando", "defiendo"],
      fuels: ["gasolina", "diesel"],
      priorities: ["fiabilidad", "seguro", "consumo"],
    },
  },
  {
    id: "toyota-yaris",
    name: "Toyota Yaris",
    shortDescription:
      "Referente de fiabilidad en utilitarios: buena opción si priorizas tranquilidad y costes previsibles.",
    budgetRange: "7.000–14.000 €",
    bestFor: ["ciudad", "uso mixto", "priorizar fiabilidad"],
    fuelNotes: "Gasolina o híbrido según generación; el híbrido puede encajar bien en ciudad.",
    whyItMakesSense:
      "Suele tener buena reputación de durabilidad y es un coche pequeño que no intimida cuando empiezas.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Batería si es híbrido",
      "Neumáticos y frenos",
      "ITV",
    ],
    estimatedMonthlyCost: "190–300 € entre seguro, combustible y mantenimiento",
    firstCarScore: 88,
    scoreChips: ["Muy fiable", "Fácil de aparcar", "Seguro razonable", "Costes previsibles"],
    tags: {
      budgets: ["5000-8000", "8000-12000", "mas-12000"],
      useCases: ["ciudad", "mixto", "trabajo"],
      confidence: ["empezando", "defiendo"],
      fuels: ["gasolina", "hibrido"],
      priorities: ["fiabilidad", "seguro", "consumo"],
    },
  },
  {
    id: "ford-fiesta",
    name: "Ford Fiesta",
    shortDescription:
      "Muy extendido, ágil en ciudad y con muchas unidades de segunda mano a precios variados.",
    budgetRange: "5.000–11.000 €",
    bestFor: ["ciudad", "conducción ágil", "presupuesto medio"],
    fuelNotes: "Gasolina habitual; revisa estado del motor si el precio parece demasiado bajo.",
    whyItMakesSense:
      "Es manejable, fácil de encontrar y puede ser una buena opción si quieres algo un poco más dinámico sin irte a coches grandes.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Embrague",
      "Ruidos en suspensión",
      "ITV",
    ],
    estimatedMonthlyCost: "175–270 € entre seguro, combustible y mantenimiento",
    firstCarScore: 80,
    scoreChips: ["Ágil", "Fácil de aparcar", "Buena oferta", "Mantenimiento conocido"],
    tags: {
      budgets: ["hasta-5000", "5000-8000", "8000-12000"],
      useCases: ["ciudad", "mixto"],
      confidence: ["defiendo", "divertido"],
      fuels: ["gasolina", "diesel"],
      priorities: ["consumo", "divertido", "fiabilidad"],
    },
  },
  {
    id: "peugeot-208",
    name: "Peugeot 208",
    shortDescription:
      "Diseño moderno y tamaño urbano; conviene revisar bien el historial de mantenimiento.",
    budgetRange: "6.000–12.000 €",
    bestFor: ["ciudad", "estilo compacto", "uso mixto"],
    fuelNotes: "Gasolina o diésel según uso; para pocos km, gasolina suele encajar mejor.",
    whyItMakesSense:
      "Es cómodo para aparcar y tiene buena presencia en el mercado de utilitarios recientes.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Embrague",
      "Electrónica y pantalla si aplica",
      "ITV",
    ],
    estimatedMonthlyCost: "180–285 € entre seguro, combustible y mantenimiento",
    firstCarScore: 78,
    scoreChips: ["Compacto", "Fácil de aparcar", "Buen diseño", "Revisar historial"],
    tags: {
      budgets: ["5000-8000", "8000-12000"],
      useCases: ["ciudad", "mixto", "trabajo"],
      confidence: ["defiendo", "divertido"],
      fuels: ["gasolina", "diesel"],
      priorities: ["consumo", "divertido", "seguro"],
    },
  },
  {
    id: "hyundai-i20",
    name: "Hyundai i20",
    shortDescription:
      "Utilitario moderno con buena garantía de fábrica en unidades más nuevas y equipamiento razonable.",
    budgetRange: "6.000–12.000 €",
    bestFor: ["ciudad", "uso mixto", "equipamiento"],
    fuelNotes: "Gasolina en la mayoría de ofertas; revisa consumo real en prueba.",
    whyItMakesSense:
      "Suele ofrecer buen equipamiento por precio y es un tamaño manejable para conductores noveles.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Embrague",
      "Neumáticos",
      "ITV y garantía restante",
    ],
    estimatedMonthlyCost: "180–275 € entre seguro, combustible y mantenimiento",
    firstCarScore: 81,
    scoreChips: ["Equipado", "Fácil de aparcar", "Seguro razonable", "Buena relación precio"],
    tags: {
      budgets: ["5000-8000", "8000-12000", "mas-12000"],
      useCases: ["ciudad", "mixto", "trabajo"],
      confidence: ["empezando", "defiendo"],
      fuels: ["gasolina"],
      priorities: ["fiabilidad", "seguro", "consumo"],
    },
  },
  {
    id: "kia-rio",
    name: "Kia Rio",
    shortDescription:
      "Hermano conceptual del i20: práctico, compacto y con buena presencia en segunda mano reciente.",
    budgetRange: "6.000–12.000 €",
    bestFor: ["ciudad", "uso mixto", "primer coche práctico"],
    fuelNotes: "Gasolina recomendable para uso urbano y mixto con pocos km anuales.",
    whyItMakesSense:
      "Es sencillo de conducir, fácil de aparcar y suele tener buen equipamiento en generaciones recientes.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Embrague",
      "Frenos y neumáticos",
      "ITV",
    ],
    estimatedMonthlyCost: "175–270 € entre seguro, combustible y mantenimiento",
    firstCarScore: 80,
    scoreChips: ["Práctico", "Fácil de aparcar", "Seguro razonable", "Equipamiento"],
    tags: {
      budgets: ["5000-8000", "8000-12000"],
      useCases: ["ciudad", "mixto", "trabajo"],
      confidence: ["empezando", "defiendo"],
      fuels: ["gasolina"],
      priorities: ["fiabilidad", "seguro", "consumo"],
    },
  },
  {
    id: "volkswagen-polo",
    name: "Volkswagen Polo",
    shortDescription:
      "Sensación de calidad en acabados; suele costar un poco más que rivales similares de otras marcas.",
    budgetRange: "7.000–14.000 €",
    bestFor: ["uso mixto", "autovía ocasional", "acabados"],
    fuelNotes: "Gasolina o diésel; para muchos km en autovía, revisa opciones diésel en buen estado.",
    whyItMakesSense:
      "Es estable en carretera y transmite confianza, aunque conviene comparar precio con un Clio o Ibiza equivalentes.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Embrague",
      "Precio vs competencia",
      "ITV",
    ],
    estimatedMonthlyCost: "195–310 € entre seguro, combustible y mantenimiento",
    firstCarScore: 83,
    scoreChips: ["Estable", "Buenos acabados", "Seguro razonable", "Mantenimiento conocido"],
    tags: {
      budgets: ["8000-12000", "mas-12000"],
      useCases: ["mixto", "autovia", "trabajo"],
      confidence: ["defiendo"],
      fuels: ["gasolina", "diesel"],
      priorities: ["fiabilidad", "seguro"],
    },
  },
  {
    id: "dacia-sandero",
    name: "Dacia Sandero",
    shortDescription:
      "Opción muy orientada al precio de compra: sencillo, espacioso para su tamaño y económico de mantener.",
    budgetRange: "5.000–10.000 €",
    bestFor: ["presupuesto ajustado", "ciudad", "familia pequeña"],
    fuelNotes: "Gasolina o GLP en algunas versiones; revisa coste de seguro según versión.",
    whyItMakesSense:
      "Si el presupuesto es lo primero, es de los coches más razonables para empezar sin gastar de más en la compra.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Acabados y equipamiento",
      "Embrague",
      "ITV",
    ],
    estimatedMonthlyCost: "160–240 € entre seguro, combustible y mantenimiento",
    firstCarScore: 79,
    scoreChips: ["Económico", "Espacioso", "Seguro asequible", "Sencillo"],
    tags: {
      budgets: ["hasta-5000", "5000-8000", "8000-12000"],
      useCases: ["ciudad", "mixto", "trabajo"],
      confidence: ["empezando", "defiendo"],
      fuels: ["gasolina"],
      priorities: ["seguro", "consumo", "fiabilidad"],
    },
  },
  {
    id: "opel-corsa",
    name: "Opel Corsa",
    shortDescription:
      "Utilitario muy común en España, fácil de encontrar y con repuestos accesibles.",
    budgetRange: "5.000–11.000 €",
    bestFor: ["ciudad", "uso mixto", "presupuesto medio"],
    fuelNotes: "Gasolina habitual; diésel solo si haces muchos km al año.",
    whyItMakesSense:
      "Es un clásico primer coche: tamaño manejable, oferta amplia y mecánica conocida en talleres.",
    watchOutFor: [
      "Historial de mantenimiento",
      "Embrague",
      "Correa o cadena de distribución",
      "ITV",
    ],
    estimatedMonthlyCost: "170–265 € entre seguro, combustible y mantenimiento",
    firstCarScore: 81,
    scoreChips: ["Fiable", "Fácil de aparcar", "Buena oferta", "Mantenimiento conocido"],
    tags: {
      budgets: ["hasta-5000", "5000-8000", "8000-12000"],
      useCases: ["ciudad", "mixto", "trabajo"],
      confidence: ["empezando", "defiendo"],
      fuels: ["gasolina", "diesel"],
      priorities: ["fiabilidad", "seguro", "consumo"],
    },
  },
];

const BUDGET_LABELS: Record<QuizBudget, string> = {
  "hasta-5000": "Hasta 5.000 €",
  "5000-8000": "5.000–8.000 €",
  "8000-12000": "8.000–12.000 €",
  "mas-12000": "Más de 12.000 €",
};

const USE_LABELS: Record<QuizUseCase, string> = {
  ciudad: "Ciudad",
  autovia: "Autovía / desplazamientos largos",
  mixto: "Mixto",
  trabajo: "Trabajo / necesito algo práctico",
};

const CONFIDENCE_LABELS: Record<QuizConfidence, string> = {
  empezando: "Estoy empezando y quiero algo fácil",
  defiendo: "Me defiendo, pero quiero algo tranquilo",
  divertido: "Quiero algo un poco más divertido",
};

const FUEL_LABELS: Record<QuizFuel, string> = {
  igual: "Me da igual",
  gasolina: "Gasolina",
  diesel: "Diésel",
  hibrido: "Híbrido si encaja",
};

const PRIORITY_LABELS: Record<QuizPriority, string> = {
  fiabilidad: "Fiabilidad",
  seguro: "Seguro barato",
  consumo: "Bajo consumo",
  divertido: "Algo más divertido",
};

export const QUIZ_QUESTIONS = [
  {
    id: "budget" as const,
    question: "¿Cuál es tu presupuesto orientativo para el coche?",
    options: Object.entries(BUDGET_LABELS).map(([value, label]) => ({
      value: value as QuizBudget,
      label,
    })),
  },
  {
    id: "useCase" as const,
    question: "¿Para qué lo vas a usar sobre todo?",
    options: Object.entries(USE_LABELS).map(([value, label]) => ({
      value: value as QuizUseCase,
      label,
    })),
  },
  {
    id: "confidence" as const,
    question: "¿Cómo te sientes conduciendo ahora mismo?",
    options: Object.entries(CONFIDENCE_LABELS).map(([value, label]) => ({
      value: value as QuizConfidence,
      label,
    })),
  },
  {
    id: "fuel" as const,
    question: "¿Tienes preferencia de combustible?",
    options: Object.entries(FUEL_LABELS).map(([value, label]) => ({
      value: value as QuizFuel,
      label,
    })),
  },
  {
    id: "priority" as const,
    question: "¿Qué es lo más importante para ti?",
    options: Object.entries(PRIORITY_LABELS).map(([value, label]) => ({
      value: value as QuizPriority,
      label,
    })),
  },
];

function calculateScore(profile: FirstCarProfile, answers: QuizAnswers): number {
  let score = profile.firstCarScore;

  if (profile.tags.budgets.includes(answers.budget)) score += 12;
  if (profile.tags.useCases.includes(answers.useCase)) score += 10;
  if (profile.tags.confidence.includes(answers.confidence)) score += 8;
  if (profile.tags.priorities.includes(answers.priority)) score += 8;

  if (answers.fuel === "igual") {
    score += 2;
  } else if (answers.fuel === "hibrido") {
    if (profile.tags.fuels.includes("hibrido")) score += 10;
    else if (profile.tags.fuels.includes("gasolina")) score += 4;
  } else if (profile.tags.fuels.includes(answers.fuel)) {
    score += 10;
  }

  if (answers.confidence === "empezando" && profile.firstCarScore >= 82) score += 3;
  if (answers.useCase === "autovia" && profile.tags.fuels.includes("diesel")) score += 4;

  return score;
}

export function getRecommendedProfiles(answers: QuizAnswers): FirstCarProfile[] {
  return [...FIRST_CAR_PROFILES]
    .map((profile) => ({ profile, score: calculateScore(profile, answers) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.profile);
}

/** Models that tend to be riskier or less ideal as a very first car (orientative). */
export const AVOID_HINTS = [
  "Coches muy deportivos o con mucha potencia para poco experiencia",
  "Unidades sin historial de mantenimiento o con precio demasiado bajo para el mercado",
  "Modelos con averías caras conocidas sin revisión previa en taller",
  "Diésel antiguo si solo vas a hacer pocos km en ciudad",
  "Coches importados sin documentación clara o con muchos propietarios en poco tiempo",
];

export const BUYING_CHECKLIST = [
  "ITV en vigor",
  "Historial de mantenimiento",
  "Kilómetros coherentes con el estado del coche",
  "Neumáticos y frenos",
  "Embrague si es manual",
  "Correa o cadena de distribución",
  "Número de propietarios",
  "Posibles cargas o reserva de dominio",
  "Precio final con transferencia y garantía",
  "Prueba de conducción si es posible",
];

export const FAQ_ITEMS = [
  {
    question: "¿Qué coche es mejor para empezar a conducir?",
    answer:
      "Uno barato de mantener, fácil de aparcar, con seguro razonable y sin averías caras conocidas. No tiene por qué ser el más bonito ni el más potente.",
  },
  {
    question: "¿Es mejor comprar a particular o a compraventa?",
    answer:
      "Depende. Un compraventa puede ofrecer garantía, pero también puede ser más caro. Un particular puede ser buena opción si el historial está claro y puedes revisar el coche bien.",
  },
  {
    question: "¿Diésel o gasolina para primer coche?",
    answer:
      "Para ciudad y pocos kilómetros suele tener más sentido gasolina. Para muchos kilómetros por autovía, un diésel puede encajar. Lo importante es el estado real del coche.",
  },
  {
    question: "¿Cuánto debería gastar en mi primer coche?",
    answer:
      "No mires solo el precio de compra. Cuenta seguro, transferencia, mantenimiento, combustible, impuestos y una reserva para imprevistos.",
  },
  {
    question: "¿Puedo comprar coche antes de aprobar el carnet?",
    answer:
      "Puedes, pero normalmente tiene más sentido esperar a tener claro cuándo vas a conducir y qué uso real le vas a dar.",
  },
];
