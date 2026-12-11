import type { Block, GuideEdition, Wave1GuideId, Inline, SourceId } from "../types";

/**
 * Spanish editions. Copy is the supplied editorial text (brief §4); only
 * fees, dates and links are replaced by references to facts and sources.
 */

const recognition: Block[] = [
  { kind: "h2", text: "¿Durante cuánto tiempo puedo conducir?" },
  {
    kind: "p",
    text: [
      "Si tu permiso extranjero cumple los requisitos de reconocimiento, está en vigor y tienes la edad exigida en España, normalmente puedes utilizarlo hasta seis meses desde que adquieres la residencia normal. Si no acreditas residencia normal, la norma general toma como referencia tu entrada regular en España. Tu situación de estancia debe seguir siendo legal. Hay convenios y situaciones especiales que modifican estas reglas. Según el formato de tu permiso, puede hacer falta una traducción oficial o un permiso internacional que lo acompañe.",
    ],
  },
  {
    kind: "p",
    text: [
      "Cuando termina el plazo, no debes seguir conduciendo con ese permiso extranjero. Eso no significa necesariamente que hayas perdido la posibilidad de canjearlo. Haber pedido cita o presentado una solicitud no amplía por sí solo el plazo.",
    ],
  },
  { kind: "cite", refs: [{ id: "RGC", articles: "21–23" }, { id: "DGT-VALID" }] },
];

function exchangeSteps(options: { procedure?: SourceId; extraDocs?: Inline[][] } = {}): Block[] {
  const openProcedure: Inline = options.procedure
    ? { source: options.procedure, text: "Abre el trámite de la DGT correspondiente al país emisor." }
    : "Abre el trámite de la DGT correspondiente al país emisor.";
  return [
    { kind: "h2", text: "Qué necesitas" },
    {
      kind: "ul",
      items: [
        ["Documento de identidad y acreditación de residencia en España."],
        ["Documentos que permitan comprobar cuándo obtuviste el permiso y dónde residías entonces."],
        ["Permiso extranjero original que reúna las condiciones de validez del convenio."],
        ["Informe de aptitud psicofísica de un centro autorizado (grupo I para coche)."],
        ["Tasa DGT ", { fact: "feeCode.exchange" }, ": ", { fact: "fee.exchange" }, " para canje sin pruebas; otros gastos no incluidos."],
        ...(options.extraDocs ?? []),
        ["Documentación adicional si la exige el procedimiento de tu país."],
      ],
    },
    { kind: "h2", text: "Cómo solicitarlo" },
    {
      kind: "ol",
      items: [
        [openProcedure, " Si te pide verificación previa, solicítala y espera su confirmación."],
        [
          "Presenta la solicitud online con ",
          { term: "Cl@ve" },
          " o certificado digital, mediante representante autorizado o por la vía presencial indicada por la DGT. Paga la tasa aplicable.",
        ],
        [
          "Atiende las solicitudes de documentación adicional. Entrega el original en la oficina que te indique la DGT para finalizar el canje y recibir la autorización provisional.",
        ],
      ],
    },
    {
      kind: "p",
      text: [
        "Puedes comenzar el trámite cuando hayas adquirido residencia normal y cumplas el convenio, sin esperar necesariamente seis meses. La DGT resuelve la solicitud; no podemos garantizar su aceptación ni la fecha de entrega.",
      ],
    },
    {
      kind: "cite",
      refs: [{ id: "RGC", articles: "22–23" }, { id: "DGT-SEDE" }, { id: "DGT-LIST" }, { id: "DGT-DIGITAL" }],
    },
  ];
}

const PRACTICE: GuideEdition["primaryCta"] = { kind: "practice" };

export const ES_EDITIONS: Record<Wave1GuideId, GuideEdition> = {
  hub: {
    guide: "hub",
    locale: "es",
    title: "Conducir en España con un carnet extranjero",
    shortLabel: "Carnet extranjero",
    description:
      "Si te has mudado a España o vienes de visita: si puedes usar tu permiso de conducir extranjero, durante cuánto tiempo y qué necesitas para canjearlo.",
    answer: [
      {
        kind: "p",
        text: [
          "¿Te has mudado a España o vienes de visita? Descubre si puedes utilizar tu permiso de conducir, durante cuánto tiempo y qué necesitas para cambiarlo por uno español.",
        ],
      },
      {
        kind: "p",
        text: [
          { strong: ["Lo primero es saber dónde se expidió tu permiso, no cuál es tu nacionalidad."] },
          " Un permiso de la UE o del EEE suele seguir siendo válido mientras esté en vigor. Los permisos de otros países están sujetos a condiciones de reconocimiento y, por regla general, a un límite de seis meses. Existen excepciones, como la protección temporal de personas desplazadas de Ucrania.",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "Elige el país que expidió tu carnet para consultar las condiciones de canje. Si no encuentras tu país, revisa la ",
          { source: "DGT-LIST", text: "lista oficial de la DGT" },
          " y la ",
          { guide: "no-agreement", text: "guía para permisos sin convenio" },
          ".",
        ],
      },
      { kind: "cite", refs: [{ id: "RGC" }, { id: "DGT-VALID" }, { id: "DGT-LIST" }, { id: "EU-UA" }] },
    ],
    appendix: recognition,
    related: [],
  },

  exchange: {
    guide: "exchange",
    locale: "es",
    title: "Cómo canjear un permiso de conducir extranjero en España",
    shortLabel: "Cómo funciona el canje",
    description:
      "Qué documentos necesitas, cómo se solicita el canje de un permiso extranjero ante la DGT y cuánto cuesta la tasa de canje sin pruebas.",
    answer: [
      {
        kind: "p",
        text: [
          "El canje permite obtener un permiso español equivalente cuando existe una vía de intercambio aplicable a tu caso. Para el permiso de coche (B), los convenios ordinarios suelen permitir hacerlo sin un nuevo examen. Comprueba los requisitos de tu país: no todos los permisos extranjeros pueden canjearse.",
        ],
      },
    ],
    body: exchangeSteps(),
    primaryCta: { kind: "official", source: "DGT-SEDE" },
    related: ["hub", "exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination", "provisional-licence", "exchange-status", "no-agreement", "eu"],
  },

  eu: {
    guide: "eu",
    locale: "es",
    title: "Carnet de conducir de la UE o del EEE en España",
    shortLabel: "Unión Europea y EEE",
    description:
      "Un permiso ordinario de la UE, Islandia, Liechtenstein o Noruega suele valer en España mientras esté en vigor. Cuándo hay que renovarlo y cómo es el canje voluntario.",
    answer: [
      {
        kind: "p",
        text: [
          "Si tienes un permiso ordinario expedido por un país de la Unión Europea, Islandia, Liechtenstein o Noruega, generalmente puedes conducir en España mientras esté en vigor. No tienes que canjearlo solo por mudarte aquí.",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "Hay una excepción importante: si tu permiso de coche tiene vigencia indefinida o superior a 15 años, la DGT exige renovarlo una vez transcurridos dos años desde que estableces tu residencia normal en España. Si vence mientras resides aquí, consulta la renovación española. El canje voluntario de un permiso europeo válido no exige examen; la tasa publicada es de ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
      {
        kind: "p",
        text: [
          "¿Tu permiso europeo se obtuvo por canje de otro de fuera de la UE? No des por hecha la misma regla: al trasladar tu residencia a otro Estado puede haber limitaciones de reconocimiento. Consulta tu caso con la DGT.",
        ],
      },
      {
        kind: "cite",
        refs: [{ id: "RGC", articles: "15–20" }, { id: "DGT-EU" }, { id: "DGT-LIST" }, { id: "EU-RECOGNITION" }],
      },
    ],
    primaryCta: { kind: "official", source: "DGT-EU" },
    related: ["hub", "exchange"],
  },

  "no-agreement": {
    guide: "no-agreement",
    locale: "es",
    title: "Cómo sacarte el carnet español si tu país no tiene convenio de canje",
    shortLabel: "Países sin convenio",
    description:
      "Si tu permiso no tiene una vía ordinaria de canje, cuándo tendrás que obtener el permiso B español y qué pasos y tasas implica.",
    answer: [
      {
        kind: "p",
        text: [
          "Si no existe una vía ordinaria de canje para tu permiso, normalmente tendrás que obtener el permiso B español para conducir después de que termine el reconocimiento de tu carnet extranjero. Estados Unidos, China continental y Rusia no aparecen en la lista de convenios ordinarios que hemos comprobado. No confundas esto con una prohibición automática de conducir durante una visita: la validez inicial depende de tu permiso y de las reglas de reconocimiento.",
        ],
      },
    ],
    body: [
      { kind: "h2", text: "Pasos para obtener el permiso B" },
      {
        kind: "p",
        text: [
          "Acredita tu residencia normal o, en el caso previsto por la normativa, una estancia por estudios de al menos seis meses. Cumple los requisitos de edad y aptitud, realiza el reconocimiento médico, solicita las pruebas y supera el examen teórico y el práctico. La tasa DGT de solicitud de examen es de ",
          { fact: "fee.exam" },
          "; los costes del reconocimiento y la preparación van aparte.",
        ],
      },
      {
        kind: "p",
        text: [
          "Existen vías especiales para determinados conductores profesionales y diplomáticos, que no son el procedimiento ordinario para coche particular. Si tienes documentación de asilo, protección internacional u otra situación especial, consulta qué acreditación admite la DGT para tu caso antes de pagar o conducir.",
        ],
      },
      { kind: "cite", refs: [{ id: "RGC", articles: "7, 21–24" }, { id: "DGT-LIST" }, { id: "DGT-NEW" }] },
    ],
    primaryCta: PRACTICE,
    secondaryCta: { kind: "official", source: "DGT-NEW" },
    related: ["hub", "exchange", "venezuela"],
  },

  ukraine: {
    guide: "ukraine",
    locale: "es",
    title: "Carnet de conducir ucraniano en España: protección temporal y canje",
    shortLabel: "Ucrania",
    description:
      "Si tu permiso ucraniano está reconocido como válido y tienes protección temporal, puedes usarlo mientras esa protección se aplique a tu caso. Cuándo y cómo canjearlo.",
    answer: [
      {
        kind: "p",
        text: [
          { strong: ["¿Tienes protección temporal?"] },
          " Si tu permiso ucraniano está reconocido como válido y eres beneficiario de la protección contemplada por el Reglamento (UE) 2022/1280, puedes utilizarlo mientras esa protección siga aplicándose a tu caso. La prórroga vigente de la UE alcanza el ",
          { fact: "date.ukraine.protectionUntil" },
          ". No tienes que canjearlo por el simple hecho de llevar seis meses en España, ni presentar traducción jurada o permiso internacional para este reconocimiento.",
        ],
      },
      { kind: "cite", refs: [{ id: "EU-UA", articles: "3" }, { id: "EU-UA-END" }] },
    ],
    body: [
      {
        kind: "p",
        text: [
          "Si no tienes esa protección, o dejas de tenerla, comprueba las condiciones ordinarias del permiso extranjero con la DGT. No todas las personas ucranianas tienen la misma situación jurídica.",
        ],
      },
      { kind: "h2", text: "¿Puedo canjearlo por un carnet español?" },
      {
        kind: "p",
        text: [
          "Sí, si cumples los requisitos del acuerdo bilateral vigente desde el ",
          { fact: "date.ukraine.agreement" },
          ". Para el equivalente español de coche (",
          { term: "B" },
          "), el canje ordinario no exige examen y la tasa DGT es de ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
      {
        kind: "p",
        text: [
          "La DGT distingue los documentos de residencia. Si presentas el resguardo de solicitud de protección temporal o la resolución, exige que hayan transcurrido seis meses desde su expedición o desde tu entrada acreditada en España. Si presentas la tarjeta de residencia, no exige esperar seis meses desde su expedición. En ambos casos debe verificarse el permiso.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "DGT-LIST" }] },
      {
        kind: "p",
        text: [
          "Prepara el permiso original, identificación, acreditación de residencia y de las fechas que te soliciten, informe médico de grupo I y tasa. ",
          { source: "DGT-UA", text: "Accede al trámite específico de Ucrania" },
          ", por internet o mediante cita de canje UA (060 o sede DGT). Finaliza en la oficina indicada con entrega del original. Los justificantes de solicitud no son un permiso nuevo.",
        ],
      },
      { kind: "h2", text: "¿Y si está caducado o lo he perdido?" },
      {
        kind: "p",
        text: [
          "No todos los permisos caducados son automáticamente válidos. El artículo 5 permite reconocer determinadas prórrogas ucranianas comunicadas oficialmente. Si has perdido el documento o te lo han robado, el artículo 6 contempla la comprobación de tus derechos de conducción por las autoridades y la posible expedición de un documento. Consulta a la DGT antes de conducir.",
        ],
      },
      { kind: "cite", refs: [{ id: "EU-UA", articles: "5–6" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-UA" },
    related: ["hub", "exchange", "ukraine-verification", "exchange-appointment", "exchange-documents", "exchange-cost", "provisional-licence", "exchange-status", "eu"],
  },

  morocco: {
    guide: "morocco",
    locale: "es",
    title: "Canjear el carnet de conducir marroquí en España",
    shortLabel: "Marruecos",
    description:
      "Existe convenio de canje con Marruecos: si tu permiso cumple los requisitos, puedes canjearlo por el permiso B sin examen, tras la verificación previa de Marruecos.",
    answer: [
      {
        kind: "p",
        text: [
          { strong: ["Sí, existe convenio de canje."] },
          " Si tu permiso marroquí reúne los requisitos, puedes obtener el equivalente español de coche sin volver a hacer el examen. El acuerdo está vigente desde el ",
          { fact: "date.morocco.agreement" },
          " y fue modificado en ",
          { fact: "year.morocco.amendment" },
          ". La tasa DGT para el canje sin pruebas es de ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-LIST" }] },
    ],
    body: [
      {
        kind: "p",
        text: [
          "La particularidad del procedimiento online es que la DGT necesita que Marruecos confirme previamente la validez de tu permiso. Primero solicita esa verificación; cuando esté confirmada, continúa con el canje. Después, entrega el permiso original en la oficina indicada. El tiempo de respuesta no está garantizado.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-MACO" }, { id: "DGT-DIGITAL" }] },
      ...recognition,
      ...exchangeSteps({ procedure: "DGT-MACO" }),
    ],
    primaryCta: { kind: "official", source: "DGT-MACO" },
    related: ["hub", "exchange", "exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination"],
  },

  argentina: {
    guide: "argentina",
    locale: "es",
    title: "Canjear la licencia de conducir argentina en España",
    shortLabel: "Argentina",
    description:
      "La licencia argentina se puede canjear sin examen si cumples el convenio. Necesitas el certificado de validez, autenticidad y antigüedad con Apostilla de La Haya.",
    answer: [
      {
        kind: "p",
        text: [
          { strong: ["Puedes canjearla si cumples el convenio."] },
          " Para el permiso de coche equivalente no se exige otro examen. El acuerdo está vigente desde el ",
          { fact: "date.argentina.agreement" },
          " y la tasa de canje sin pruebas es de ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "La documentación adicional más importante es el certificado argentino de validez, autenticidad y antigüedad de la licencia, con Apostilla de La Haya. Comprueba cómo obtenerlo ante la autoridad emisora de tu licencia. No lo confundas con el permiso internacional ni con una simple fotocopia del carnet. Conserva pruebas de cuándo obtuviste la licencia por primera vez y de tu residencia en ese momento, aunque después la hayas renovado.",
        ],
      },
      {
        kind: "p",
        text: [{ source: "DGT-ARPE", text: "Utiliza el trámite de la DGT que agrupa Argentina, Perú y Uruguay." }],
      },
      { kind: "cite", refs: [{ id: "DGT-LIST" }, { id: "DGT-ARPE" }] },
      ...recognition,
      ...exchangeSteps({
        procedure: "DGT-ARPE",
        extraDocs: [["Certificado argentino de validez, autenticidad y antigüedad de la licencia, con Apostilla de La Haya."]],
      }),
    ],
    primaryCta: { kind: "official", source: "DGT-ARPE" },
    related: ["hub", "exchange", "peru", "exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination"],
  },

  colombia: {
    guide: "colombia",
    locale: "es",
    title: "Canjear la licencia de conducción colombiana en España",
    shortLabel: "Colombia",
    description:
      "La licencia colombiana se canjea sin examen si cumples el convenio, después de que Colombia confirme su validez. Pasos, documentos y tasa.",
    answer: [
      {
        kind: "p",
        text: [
          "El convenio está vigente desde el ",
          { fact: "date.colombia.agreement" },
          ". Si tu licencia colombiana reúne las condiciones, puedes canjearla por el permiso de coche español sin examen; la tasa DGT es de ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "En el trámite online, la DGT debe solicitar a Colombia que confirme la validez de tu licencia antes de que puedas presentar el canje. Inicia esa verificación y espera la confirmación. A continuación presenta la solicitud y completa la entrega del original en la oficina indicada. Si ya llevas más de seis meses de residencia normal, una verificación pendiente no te autoriza por sí sola a conducir.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-LIST" }, { id: "DGT-MACO" }, { id: "DGT-DIGITAL" }] },
      ...recognition,
      ...exchangeSteps({ procedure: "DGT-MACO" }),
    ],
    primaryCta: { kind: "official", source: "DGT-MACO" },
    related: ["hub", "exchange", "exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination"],
  },

  peru: {
    guide: "peru",
    locale: "es",
    title: "Canjear el brevete peruano en España",
    shortLabel: "Perú",
    description:
      "El brevete peruano se puede canjear por el permiso B español sin examen si cumples el convenio. Trámite de la DGT, documentos y tasa.",
    answer: [
      {
        kind: "p",
        text: [
          "El convenio con Perú está vigente desde el ",
          { fact: "date.peru.agreement" },
          ". Si cumples sus condiciones, el canje de un permiso equivalente al ",
          { term: "B" },
          " español no exige examen. La tasa de canje sin pruebas es de ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "La DGT agrupa el trámite de Perú con los de Argentina y Uruguay. ",
          { source: "DGT-ARPE", text: "Consulta esa ficha" },
          " para preparar el permiso original y acreditar la residencia y la fecha de obtención. El certificado apostillado que esa ficha exige específicamente a Argentina no debe confundirse con un requisito general del trámite peruano. La DGT puede solicitar documentación adicional para comprobar tu permiso.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-LIST" }, { id: "DGT-ARPE" }] },
      ...recognition,
      ...exchangeSteps({ procedure: "DGT-ARPE" }),
    ],
    primaryCta: { kind: "official", source: "DGT-ARPE" },
    related: ["hub", "exchange", "argentina", "exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination"],
  },

  "united-kingdom": {
    guide: "united-kingdom",
    locale: "es",
    title: "Carnet de conducir británico en España: validez y canje",
    shortLabel: "Reino Unido",
    description:
      "Con el acuerdo de 2023, los residentes que cumplan los requisitos pueden canjear el permiso británico sin examen. Código de comprobación DVLA o DVA y permisos caducados.",
    answer: [
      {
        kind: "p",
        text: [
          "Tras el acuerdo de ",
          { fact: "year.uk.agreement" },
          ", los residentes que cumplan sus requisitos pueden canjear un permiso británico por el equivalente español de coche sin examen. El acuerdo se aplica desde el ",
          { fact: "date.uk.agreement" },
          ". Para nuevos residentes, la regla ordinaria es conducir con un permiso reconocido y en vigor durante un máximo de seis meses desde que adquieren la residencia normal. La tasa de canje sin pruebas es de ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-LIST" }, { id: "BOE-GB" }, { id: "GOV-GB" }] },
    ],
    body: [
      { kind: "h2", text: "El código de comprobación" },
      {
        kind: "p",
        text: [
          "Para permisos de Gran Bretaña, solicita el ",
          { source: "GB-CODE", text: "check code de DVLA" },
          ". Para Irlanda del Norte, utiliza el ",
          { source: "NI-CODE", text: "servicio DVA" },
          ". La DGT indica que no hace falta ese código para Gibraltar. Facilítalo según las instrucciones del ",
          { source: "DGT-GB", text: "trámite británico de la DGT" },
          ".",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-GB" }, { id: "GB-CODE" }, { id: "NI-CODE" }] },
      { kind: "h2", text: "¿Y si mi carnet ha caducado?" },
      {
        kind: "p",
        text: [
          "El convenio permite admitir permisos caducados que estaban vigentes al entrar en España. Esto no significa que se pueda conducir con un carnet caducado: se trata de una excepción para el canje. Comprueba el resto de requisitos de residencia, obtención y documentación.",
        ],
      },
      { kind: "cite", refs: [{ id: "BOE-GB" }, { id: "DGT-GB" }] },
      ...exchangeSteps({
        procedure: "DGT-GB",
        extraDocs: [
          [
            "Código de comprobación de DVLA (Gran Bretaña) o DVA (Irlanda del Norte); la DGT indica que no hace falta para Gibraltar.",
          ],
        ],
      }),
    ],
    primaryCta: { kind: "official", source: "DGT-GB" },
    related: ["hub", "exchange", "exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination"],
  },

  venezuela: {
    guide: "venezuela",
    locale: "es",
    title: "Licencia de conducir venezolana en España: convenio suspendido",
    shortLabel: "Venezuela",
    description:
      "El canje ordinario de la licencia venezolana está suspendido. Qué reconocimiento inicial puede aplicarse y cómo obtener el permiso español.",
    answer: [
      {
        kind: "p",
        text: [
          { strong: ["El canje ordinario está suspendido."] },
          " España suspendió la aplicación del acuerdo de ",
          { fact: "year.venezuela.agreement" },
          " con efectos desde el ",
          { fact: "date.venezuela.suspensionEffective" },
          ". La suspensión se publicó en el BOE el ",
          { fact: "date.venezuela.suspensionPublished" },
          ". En la lista vigente de convenios de la DGT que hemos comprobado no aparece Venezuela. No hemos confirmado una reactivación oficial.",
        ],
      },
      { kind: "cite", refs: [{ id: "BOE-VE" }, { id: "DGT-LIST" }] },
    ],
    body: [
      { kind: "h2", text: "¿Puedo conducir mientras tanto?" },
      {
        kind: "p",
        text: [
          "No tener un convenio de canje no elimina por sí solo todas las posibilidades de reconocimiento inicial de un permiso extranjero. Comprueba si tu licencia reúne las condiciones del artículo 21: formato reconocido, vigencia, edad y plazo correspondiente. Normalmente son seis meses como máximo desde la residencia normal o, si no se acredita, desde la entrada regular. No des por válida una licencia digital o en PDF sin confirmar su reconocimiento con la DGT.",
        ],
      },
      { kind: "h2", text: "¿Qué alternativa tengo?" },
      {
        kind: "p",
        text: [
          "Si no tienes otra vía de obtención o canje aplicable, tendrás que obtener el permiso español mediante las pruebas correspondientes para seguir conduciendo tras finalizar el reconocimiento. Consulta la ",
          { guide: "no-agreement", text: "guía para países sin convenio" },
          ". Si eres conductor profesional, existen condiciones específicas distintas del canje ordinario de coche particular.",
        ],
      },
      { kind: "cite", refs: [{ id: "RGC", articles: "7, 21–24" }, { id: "DGT-NEW" }] },
    ],
    primaryCta: PRACTICE,
    related: ["hub", "no-agreement"],
  },
};
