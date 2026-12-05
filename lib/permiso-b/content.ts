/**
 * Content for /que-se-puede-conducir-con-el-permiso-b.
 *
 * Every figure here comes from the Reglamento General de Conductores
 * (RD 818/2009, consolidated text) or from the DGT pages listed in SOURCES.
 * The prose lives in the page component; tables, FAQs, examples and sources
 * live here so they stay reviewable in one place.
 */

export const PERMISO_B_ELIGIBILITY_SLUG =
  "que-se-puede-conducir-con-el-permiso-b" as const;

export const CONTENT_VERIFIED_AT = {
  iso: "2026-12-05",
  label: "5 de diciembre de 2026",
} as const;

export const PAGE_META = {
  title: "Qué se puede conducir con el permiso B | Cero Fallos",
  description:
    "Turismos y furgonetas hasta 3.500 kg y 9 plazas, ciclomotores, motos de 125 cc con 3 años de carnet y remolques: qué permite el B y qué no.",
} as const;

export type EligibilityStatus = "yes" | "conditional" | "no";

export const STATUS_LABELS: Record<EligibilityStatus, string> = {
  yes: "Sí",
  conditional: "Con condiciones",
  no: "No",
};

export type VehicleRule = {
  vehicle: string;
  status: EligibilityStatus;
  limit: string;
};

/** Vehicles you can drive with no trailer attached. */
export const VEHICLES_WITHOUT_TRAILER: VehicleRule[] = [
  {
    vehicle: "Turismo o furgoneta de hasta 3.500 kg",
    status: "yes",
    limit: "MMA de 3.500 kg como máximo y hasta 8 pasajeros además del conductor.",
  },
  {
    vehicle: "Furgoneta o chasis-cabina de más de 3.500 kg",
    status: "conditional",
    limit:
      "Necesitas el C1 (hasta 7.500 kg) o el C, según la masa. Excepción: furgón de mercancías con combustible alternativo, hasta 4.250 kg y sin remolque, con un B de más de dos años.",
  },
  {
    vehicle: "Autocaravana de hasta 3.500 kg",
    status: "yes",
    limit: "También cuenta el número de plazas: 9 como máximo, conductor incluido.",
  },
  {
    vehicle: "Autocaravana de más de 3.500 kg",
    status: "no",
    limit: "C1 hasta 7.500 kg; por encima de esa masa, el permiso que corresponda a su MMA.",
  },
  {
    vehicle: "Ciclomotor y cuatriciclo ligero",
    status: "yes",
    limit: "Hasta 50 cm³ y 45 km/h. Sin examen adicional.",
  },
  {
    vehicle: "Triciclo o cuatriciclo de motor",
    status: "yes",
    limit: "Hasta los 21 años no cubre triciclos de más de 15 kW.",
  },
  {
    vehicle: "Motocicleta de 125 cc (A1)",
    status: "conditional",
    limit: "Solo en España y con un B en vigor de más de 3 años: 125 cm³, 11 kW y 0,1 kW/kg.",
  },
  {
    vehicle: "Motocicleta A2 o A",
    status: "no",
    limit:
      "Requiere el permiso A2 o A. El B, como el resto de permisos no específicos de moto, no autoriza motocicletas con sidecar.",
  },
  {
    vehicle: "Minibús o autobús de más de 9 plazas",
    status: "no",
    limit:
      "D1 si no pasa de 16 pasajeros además del conductor ni de 8 metros de longitud; si supera cualquiera de los dos, D.",
  },
  {
    vehicle: "Furgón de mercancías de 3.501 a 4.250 kg con combustible alternativo",
    status: "conditional",
    limit:
      "Solo en España, sin remolque y con un B de más de 2 años. El exceso de masa debe venir de la propulsión.",
  },
  {
    vehicle: "Vehículo especial no agrícola de hasta 3.500 kg y 40 km/h",
    status: "yes",
    limit:
      "Si supera cualquiera de los dos límites, necesitas el permiso que corresponda a su masa. Si transporta personas, manda el número de personas, no esta regla.",
  },
];

/** Trailers, caravans and combinations. */
export const VEHICLES_WITH_TRAILER: VehicleRule[] = [
  {
    vehicle: "Remolque o caravana de hasta 750 kg",
    status: "yes",
    limit: "Basta el B. Comprueba antes la masa máxima remolcable (MMR) del coche.",
  },
  {
    vehicle: "Remolque de más de 750 kg con conjunto de hasta 3.500 kg",
    status: "yes",
    limit: "También basta el B: lo que cuenta es la MMA del conjunto.",
  },
  {
    vehicle: "Conjunto de 3.501 a 4.250 kg con remolque de más de 750 kg",
    status: "conditional",
    limit: "Necesitas el código 96 anotado en el permiso.",
  },
  {
    vehicle: "Remolque de hasta 3.500 kg con conjunto de más de 4.250 kg",
    status: "no",
    limit: "Necesitas el B+E.",
  },
  {
    vehicle: "Remolque o semirremolque de más de 3.500 kg",
    status: "no",
    limit:
      "C1+E mientras la MMA del conjunto no pase de 12.000 kg. Por encima de esa cifra el C+E ya no encaja con un coche del B: verificación especializada.",
  },
];

export type Example = {
  carMma: string;
  trailerMma: string;
  combinationMma: string;
  result: string;
  detail: string;
};

export const EXAMPLES: Example[] = [
  {
    carMma: "2.000 kg",
    trailerMma: "600 kg",
    combinationMma: "2.600 kg",
    result: "Permiso B",
    detail: "El remolque no llega a 750 kg.",
  },
  {
    carMma: "2.200 kg",
    trailerMma: "1.300 kg",
    combinationMma: "3.500 kg",
    result: "Permiso B",
    detail: "El remolque pasa de 750 kg, pero el conjunto no supera 3.500 kg.",
  },
  {
    carMma: "2.400 kg",
    trailerMma: "1.600 kg",
    combinationMma: "4.000 kg",
    result: "Código 96",
    detail: "Conjunto entre 3.500 y 4.250 kg con remolque de más de 750 kg.",
  },
  {
    carMma: "2.500 kg",
    trailerMma: "2.000 kg",
    combinationMma: "4.500 kg",
    result: "B+E",
    detail: "Pasa de 4.250 kg, pero el remolque sigue por debajo de 3.500 kg.",
  },
  {
    carMma: "2.500 kg",
    trailerMma: "4.000 kg",
    combinationMma: "6.500 kg",
    result: "C1+E",
    detail: "El remolque supera los 3.500 kg que cubre el B+E.",
  },
  {
    carMma: "3.500 kg",
    trailerMma: "9.000 kg",
    combinationMma: "12.500 kg",
    result: "Fuera de esta guía",
    detail:
      "El conjunto supera los 12.000 kg del C1+E con un coche del B: el C+E exige un tractor C, así que no se resuelve con un permiso B.",
  },
];

export type Faq = {
  question: string;
  answer: string;
};

export const FAQS: Faq[] = [
  {
    question: "¿Cuántos kilos puedo conducir con el permiso B?",
    answer:
      "Un automóvil de hasta 3.500 kg de masa máxima autorizada (MMA) y hasta 9 plazas, conductor incluido. Con remolque, el límite depende del conjunto: hasta 750 kg de remolque siempre cabe en el B, y por encima de esa masa solo si el conjunto no pasa de 3.500 kg o si tienes el código 96.",
  },
  {
    question: "¿Puedo conducir una furgoneta de 4.250 kg con el B?",
    answer:
      "Solo en un caso muy concreto: furgón de mercancías, sin remolque, con un B de más de dos años y siempre que el exceso sobre 3.500 kg venga únicamente del sistema de propulsión de un combustible alternativo, sin ganar capacidad de carga. Es una autorización válida solo en España. Si no encaja en esos requisitos, necesitas el C1.",
  },
  {
    question: "¿Puedo llevar remolque con el permiso B?",
    answer:
      "Sí. Hasta 750 kg de MMA no necesitas nada más. Si el remolque pasa de 750 kg, puedes seguir con el B cuando la MMA del conjunto no supere 3.500 kg; entre 3.500 y 4.250 kg necesitas el código 96. Por encima de 4.250 kg, el B+E cubre remolques de hasta 3.500 kg. Con un remolque mayor y un coche del B, el conjunto no pasa de 12.000 kg con el C1+E; más allá de esa cifra hace falta una verificación especializada.",
  },
  {
    question: "¿Qué diferencia hay entre el B96 y el B+E?",
    answer:
      "El código 96 no es una clase de permiso: es una anotación que se añade al B después de superar una prueba de maniobras o una formación, y te deja llevar conjuntos de hasta 4.250 kg. El B+E es un permiso propio y cubre remolques o semirremolques de hasta 3.500 kg, sin el techo de 4.250 kg del conjunto.",
  },
  {
    question: "¿Puedo conducir una moto de 125 cc con el permiso B?",
    answer:
      "Solo si tu B está en vigor, tiene más de tres años de antigüedad y la moto entra en la categoría A1: 125 cm³, 11 kW y 0,1 kW/kg como máximo. Puedes conducirla únicamente en territorio nacional y no te convierte en titular del A1. Si tu permiso tiene adaptaciones o restricciones, Tráfico debe anotarlas antes.",
  },
  {
    question: "¿Cuántas plazas puede tener el vehículo?",
    answer:
      "Ocho pasajeros además del conductor, es decir, nueve plazas contando a quien conduce. Un vehículo de nueve plazas entra; uno de diez ya no, aunque su masa esté por debajo de 3.500 kg: necesita el D1, que llega a 16 pasajeros y 8 metros de longitud, o el D si supera esos límites.",
  },
  {
    question: "¿Puedo conducir un quad o un triciclo con el B?",
    answer:
      "Sí. El B autoriza triciclos y cuatriciclos de motor, y también los cuatriciclos ligeros, que van incluidos en la categoría de ciclomotor. La única limitación de edad es la de los triciclos: hasta los 21 años no puedes conducir uno de más de 15 kW.",
  },
  {
    question: "¿El permiso B sirve para una autocaravana?",
    answer:
      "Si su MMA no pasa de 3.500 kg y tiene nueve plazas o menos, sí. Por encima de 3.500 kg la autocaravana entra en el C1 si no pasa de 7.500 kg; por encima de esa masa, el permiso que corresponda a su MMA (C o superior).",
  },
  {
    question: "¿La equivalencia de 125 cc vale fuera de España?",
    answer:
      "No. Es una autorización nacional: fuera de España necesitas el permiso A1, aunque tengas el B desde hace años. El código 96 y el B+E, en cambio, son categorías armonizadas en la Unión Europea.",
  },
  {
    question: "¿Puedo conducir un camión pequeño con el B?",
    answer:
      "No. Por encima de 3.500 kg de MMA hace falta el C1, que llega hasta 7.500 kg, o el C por encima de esa cifra. La única excepción es la de los furgones de mercancías con combustible alternativo descrita arriba.",
  },
];

export type Source = {
  label: string;
  href: string;
  detail: string;
};

export const SOURCES: Source[] = [
  {
    label: "BOE: Reglamento General de Conductores",
    href: "https://www.boe.es/buscar/act.php?id=BOE-A-2009-9481",
    detail:
      "Real Decreto 818/2009, texto consolidado. Artículos 4 y 5: vehículos que autoriza cada permiso, edad y código 96.",
  },
  {
    label: "DGT: clases de permisos de conducir",
    href: "https://www.dgt.es/nuestros-servicios/permisos-de-conducir/clases-de-permisos-de-conducir/",
    detail:
      "Resumen oficial de las categorías B y B+E y de la autorización para conjuntos de 3.500 a 4.250 kg.",
  },
  {
    label: "DGT: con caravana, remolque o autocaravana",
    href: "https://www.dgt.es/muevete-con-seguridad/viaja-seguro/en-autocaravana/",
    detail:
      "Límites de 750 kg y 4.250 kg, matrícula y seguro del remolque, masa máxima remolcable y velocidades.",
  },
  {
    label: "BOE: Reglamento General de Vehículos",
    href: "https://www.boe.es/buscar/act.php?id=BOE-A-1999-1826",
    detail:
      "Real Decreto 2822/1998, anexo IX: masas y dimensiones máximas autorizadas, incluida la masa máxima remolcable del vehículo tractor.",
  },
  {
    label: "DGT: en moto",
    href: "https://www.dgt.es/muevete-con-seguridad/viaja-seguro/en-moto/",
    detail:
      "Equivalencia del permiso B con más de tres años para motocicletas A1 dentro de España.",
  },
  {
    label: "DGT: conducción acompañada desde los 17 años",
    href: "https://www.dgt.es/comunicacion/noticias/20260420-conduccion-acompanada/",
    detail:
      "Cambio pendiente de la Directiva (UE) 2025/2205: aún sin trasponer al ordenamiento español.",
  },
  {
    label: "EUR-Lex: Directiva (UE) 2025/2205",
    href: "https://eur-lex.europa.eu/eli/dir/2025/2205/oj",
    detail:
      "Norma europea sobre el permiso de conducción. Plazo de transposición: 26 de noviembre de 2028.",
  },
];

export type Myth = {
  claim: string;
  reality: string;
};

export const MYTHS: Myth[] = [
  {
    claim: "«Con el B puedo remolcar hasta 4.250 kg.»",
    reality:
      "Los 4.250 kg son la MMA del conjunto, no del remolque. El código 96 amplía el conjunto hasta 4.250 kg cuando el remolque pasa de 750 kg, siempre dentro de la homologación del vehículo tractor y de sus límites técnicos. El tope de 3.500 kg de remolque es el del B+E, no el del código 96.",
  },
  {
    claim: "«El B me deja conducir cualquier moto de 125 cc.»",
    reality:
      "Solo con más de tres años de antigüedad, solo en España y solo si la moto cumple los límites del A1. Una 125 cc de más de 11 kW no entra.",
  },
  {
    claim: "«El B96 es un carnet nuevo que hay que sacarse aparte.»",
    reality:
      "Es una anotación en tu permiso B. No cambia la clase del permiso ni sustituye al B+E.",
  },
  {
    claim: "«Si el coche pesa 3.500 kg, puedo enganchar lo que quiera mientras no pase de 4.250 kg.»",
    reality:
      "La ficha técnica manda: la masa máxima remolcable del coche puede ser muy inferior. El permiso autoriza, pero no levanta los límites del vehículo.",
  },
  {
    claim: "«Con el B puedo llevar un remolque grande si voy despacio.»",
    reality:
      "La masa no depende de la velocidad. Un remolque de más de 3.500 kg con un coche del B exige C1+E mientras el conjunto no pase de 12.000 kg, aunque circules a 40 km/h.",
  },
];
