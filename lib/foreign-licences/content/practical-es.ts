import type { GuideEdition, PracticalGuideId } from "../types";

/**
 * Spanish practical guides (Wave 2 brief §4). Copy is the supplied text;
 * the fee, durations and years are fact references and the bracketed
 * source ids are citations. The brief's "DGT-LIST" is DGT-SEDE here (same
 * page). Spanish portal labels are glossary terms.
 */
export const ES_PRACTICAL_EDITIONS: Record<PracticalGuideId, GuideEdition> = {
  "exchange-appointment": {
    guide: "exchange-appointment",
    locale: "es",
    title: "Cómo pedir cita para canjear el carnet de conducir en España",
    shortLabel: "Cita para el canje",
    description:
      "Canje digital o cita previa en la DGT: cómo solicitar el trámite, cuándo necesitas un localizador y qué hacer si no hay citas.",
    answer: [
      {
        kind: "p",
        text: [
          "Antes de buscar una cita, comprueba si puedes iniciar el canje por internet. El procedimiento digital para países con convenio permite presentar la solicitud sin reservar tú mismo una cita inicial. El trámite concreto depende del país que expidió tu permiso.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-DIGITAL" }, { id: "DGT-SEDE" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-SEDE", label: "Consultar el trámite de mi país" },
    secondaryCta: { kind: "official", source: "DGT-APPOINT", label: "Portal de citas" },
    body: [
      { kind: "h2", text: "Si haces el canje por internet" },
      {
        kind: "p",
        text: [
          "Identifícate con ",
          { term: "Cl@ve" },
          " o certificado digital, o utiliza un representante debidamente autorizado. Marruecos y Colombia requieren una comprobación previa del permiso: espera la respuesta favorable y utiliza el localizador que te facilite la DGT. Para Argentina, Perú, Ucrania y Reino Unido no se exige ese localizador antes de iniciar la solicitud digital. Esto no elimina los requisitos de comprobación del permiso.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-DIGITAL" }] },
      {
        kind: "p",
        text: [
          "Prepara los ",
          { guide: "exchange-documents", text: "documentos" },
          " y el ",
          { guide: "medical-examination", text: "reconocimiento médico" },
          ", presenta la solicitud y paga la tasa. Sigue las instrucciones recibidas de la DGT para entregar el original y obtener la autorización provisional.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-DIGITAL" }] },
      { kind: "h2", text: "Si necesitas una cita presencial" },
      {
        kind: "p",
        text: [
          "Abre el trámite de tu país y sigue el enlace de cita correspondiente. Para Ucrania existe una vía específica de cita de canje UA; también puedes consultar el 060. Guarda el justificante y revisa qué documentos debes llevar. Si necesitas cambiar de oficina o fecha, comprueba primero las condiciones del trámite.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "DGT-SEDE" }] },
      { kind: "h2", text: "¿Qué significan los mensajes del portal?" },
      {
        kind: "dl",
        items: [
          { term: "Canje de permisos", definition: ["cambio de permiso extranjero por uno español."] },
          { term: "Pedir cita", definition: ["reservar atención."] },
          {
            term: "Aceptada",
            definition: ["respuesta favorable a una comprobación, cuando corresponde; no equivale a un permiso español."],
          },
          { term: "Rechazada", definition: ["respuesta desfavorable; consulta con la DGT antes de continuar."] },
          { term: "Localizador", definition: ["código de referencia."] },
          { term: "Mis citas", definition: ["tus reservas."] },
          { term: "Descargar justificante", definition: ["guardar el comprobante."] },
          { term: "Subsanar", definition: ["corregir o completar una solicitud."] },
        ],
      },
      { kind: "p", text: ["Son términos orientativos; la interfaz concreta puede variar."] },
      { kind: "cite", refs: [{ id: "DGT-DIGITAL" }] },
      { kind: "h2", text: "¿Y si no encuentro citas?" },
      {
        kind: "p",
        text: [
          "Comprueba las vías oficiales alternativas y las oficinas ofrecidas para tu trámite. No hay un horario de liberación de citas ni un plazo de espera que podamos garantizar. Para el canje ucraniano, la DGT advierte que anular una cita puede obligarte a comenzar el procedimiento de nuevo y repetir la comprobación. No compres citas ni compartas tus claves con desconocidos.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }] },
    ],
    related: ["exchange", "exchange-documents", "medical-examination", "exchange-cost", "exchange-status", "ukraine"],
  },

  "ukraine-verification": {
    guide: "ukraine-verification",
    locale: "es",
    title: "Mi carnet ucraniano no aparece en la base de datos: qué hacer",
    shortLabel: "Verificar carnet ucraniano",
    description:
      "Comprueba tu permiso ucraniano en el registro oficial y descubre cómo pedir una confirmación o corregir datos desde España.",
    answer: [
      {
        kind: "p",
        text: [
          "Que tu permiso no aparezca en la consulta electrónica ucraniana no demuestra por sí solo que sea inválido. El Ministerio del Interior de Ucrania explica que algunos permisos anteriores a ",
          { fact: "year.ukraine.incompleteRecordsBefore" },
          " tienen datos incompletos o ausentes.",
        ],
      },
      { kind: "cite", refs: [{ id: "UA-CONFIRM" }] },
    ],
    primaryCta: { kind: "official", source: "UA-VERIFY", label: "Consultar mi permiso en Ucrania" },
    body: [
      { kind: "h2", text: "1. Comprueba los datos" },
      {
        kind: "p",
        text: [
          "Utiliza la consulta oficial del Centro Principal de Servicios del Ministerio del Interior (MVS). Revisa que has introducido correctamente los datos solicitados. Esta comprobación personal no sustituye la verificación de la DGT.",
        ],
      },
      { kind: "cite", refs: [{ id: "UA-VERIFY" }, { id: "DGT-UA" }] },
      { kind: "h2", text: "2. Si el registro tiene errores o faltan datos" },
      {
        kind: "p",
        text: [
          "Consulta las instrucciones oficiales de actualización y accede al ",
          { term: "Кабінет водія", lang: "uk" },
          " (área personal del conductor). Solicita la corrección de datos según sus indicaciones. Algunas incidencias no se resuelven a distancia.",
        ],
      },
      { kind: "cite", refs: [{ id: "UA-UPDATE" }, { id: "UA-ACCOUNT" }] },
      { kind: "h2", text: "3. Solicita una confirmación oficial desde España" },
      {
        kind: "p",
        text: [
          "El MVS ofrece una vía de solicitud electrónica al centro principal o regional para acreditar la expedición y los datos del permiso. En su web, busca ",
          { term: "Публічна інформація", lang: "uk" },
          " (información pública) y ",
          { term: "Електронне звернення громадян", lang: "uk" },
          " (solicitud electrónica de ciudadanos). Consulta las instrucciones vigentes antes de enviar documentación. Pregunta a la DGT si necesita ese documento y si exige apostilla o traducción: no pagues por trámites innecesarios.",
        ],
      },
      { kind: "cite", refs: [{ id: "UA-CONFIRM" }] },
      { kind: "h2", text: "4. Si necesitas conducir o canjearlo" },
      {
        kind: "p",
        text: [
          "Pide a la DGT que confirme qué documentación acepta. Un resultado de búsqueda negativo o positivo no resuelve por sí solo tu situación en España. Consulta nuestra ",
          { guide: "ukraine", text: "guía de Ucrania" },
          " para protección temporal, permisos caducados y pérdida o robo. Utiliza únicamente canales oficiales para enviar documentación personal.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "EU-UA" }] },
    ],
    related: ["ukraine", "exchange-appointment", "exchange-documents", "provisional-licence"],
  },

  "exchange-documents": {
    guide: "exchange-documents",
    locale: "es",
    title: "Documentos necesarios para canjear el carnet de conducir en España",
    shortLabel: "Documentos del canje",
    description:
      "Prepara la documentación del canje del permiso B con una lista interactiva y enlaces oficiales de la DGT.",
    answer: [
      {
        kind: "p",
        text: [
          "Para un canje ordinario del permiso B prepara tu identificación, residencia, permiso extranjero, informe médico y solicitud. Los justificantes adicionales dependen del país y de tu situación. Usa esta lista como preparación, no como confirmación de que cumples todos los requisitos.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-UA" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-SEDE", label: "Revisar los requisitos oficiales" },
    body: [
      { kind: "tool", tool: "exchange-checklist" },
      { kind: "h2", text: "Documentos que pueden variar" },
      {
        kind: "p",
        text: [
          "Comprueba si debes acreditar la residencia cuando obtuviste el permiso, obtener una certificación del país emisor o completar su verificación. Si haces el trámite presencial, lleva los originales y el impreso que corresponda. Si lo haces por internet, prepara copias legibles y conserva los originales.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-DIGITAL" }] },
      { kind: "h2", text: "¿Hace falta una fotografía?" },
      {
        kind: "p",
        text: [
          "La DGT puede reutilizar una fotografía que ya tenga registrada. Si no dispone de una válida o te pide una nueva, sigue las instrucciones de tu trámite. No des por hecho que necesitas dos fotografías.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA-CURRENT" }] },
      { kind: "h2", text: "Casos específicos" },
      {
        kind: "p",
        text: [
          "Argentina: consulta el certificado apostillado que explica nuestra ",
          { guide: "argentina", text: "guía argentina" },
          ". Ucrania: consulta las condiciones de residencia y las excepciones para pérdida o robo en la ",
          { guide: "ukraine", text: "guía ucraniana" },
          ". Para otros países, revisa su procedimiento. Si la DGT te solicita subsanar, aporta lo que te indique por el canal oficial.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-UA" }] },
    ],
    related: ["exchange", "exchange-appointment", "medical-examination", "exchange-cost", "argentina", "ukraine"],
  },

  "exchange-cost": {
    guide: "exchange-cost",
    locale: "es",
    title: "Cuánto cuesta canjear el carnet de conducir en España",
    shortLabel: "Coste del canje",
    description:
      "Tasa DGT 2.3, reconocimiento médico y otros gastos: calcula el presupuesto de un canje de permiso B sin examen.",
    answer: [
      {
        kind: "p",
        text: [
          "La tasa de la DGT para un canje sin pruebas adicionales es de ",
          { fact: "fee.exchange" },
          ". No incluye el reconocimiento médico ni otros documentos o desplazamientos. El precio final depende de lo que necesites.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-UA" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-SEDE", label: "Consultar tarifas y trámite oficial" },
    body: [
      { kind: "tool", tool: "exchange-cost-calculator" },
      { kind: "h2", text: "Qué gastos incluir" },
      {
        kind: "p",
        text: [
          "Pregunta al ",
          { guide: "medical-examination", text: "centro autorizado" },
          " cuánto cobra por el reconocimiento. Añade solo las traducciones, certificados, apostillas o desplazamientos que realmente necesites. No hay un precio médico único verificado en esta guía.",
        ],
      },
      { kind: "h2", text: "Cómo pagar" },
      {
        kind: "p",
        text: [
          "En el trámite digital puedes seguir las instrucciones de pago de la solicitud. Si pagas en una oficina de tráfico cuando el trámite lo permite, lleva tarjeta bancaria: no se admite efectivo. Conserva el justificante si has pagado antes.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "DGT-SEDE" }] },
      { kind: "h2", text: "Si no existe convenio o necesitas pruebas" },
      {
        kind: "p",
        text: [
          "El cálculo anterior solo corresponde al canje sin pruebas adicionales. Si no puedes canjear tu permiso, consulta nuestra ",
          { guide: "no-agreement", text: "guía para obtener el permiso B español" },
          ". Los permisos profesionales pueden tener otras tasas y requisitos.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }] },
    ],
    related: ["exchange", "exchange-documents", "medical-examination", "no-agreement"],
  },

  "medical-examination": {
    guide: "medical-examination",
    locale: "es",
    title: "Reconocimiento médico para canjear el carnet de conducir",
    shortLabel: "Reconocimiento médico",
    description:
      "Dónde obtener el informe psicofísico del grupo I, cuánto dura y cuándo conviene hacerlo antes del canje del permiso B.",
    answer: [
      {
        kind: "p",
        text: [
          "Para un canje ordinario de coche sin pruebas adicionales se exige el informe de aptitud psicofísica del grupo I, expedido por un centro autorizado. Su validez es de ",
          { fact: "number.medicalReportValidityDays" },
          " días.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "DGT-MED-90" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-MED", label: "Buscar centros autorizados" },
    body: [
      { kind: "h2", text: "Cómo encontrar un centro" },
      {
        kind: "p",
        text: [
          "Consulta el directorio de la DGT y pide precio y disponibilidad directamente al centro. En España puedes buscar también ",
          { term: "centro de reconocimiento de conductores" },
          " o ",
          { term: "certificado médico conductores" },
          ", pero comprueba que el centro está autorizado.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-MED" }] },
      { kind: "h2", text: "Qué pedir y qué llevar" },
      {
        kind: "p",
        text: [
          "Explica que necesitas un informe para el canje de un permiso extranjero de categoría B. Pregunta qué identificación, documentación y elementos que uses habitualmente para conducir (por ejemplo, gafas) debes llevar. El centro realiza la evaluación física, mental y de coordinación y tramita el informe conforme a las instrucciones de la DGT.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-MED-REPORT" }] },
      { kind: "h2", text: "Cuándo hacerlo" },
      {
        kind: "p",
        text: [
          "El informe debe estar vigente al presentar la solicitud. Si aún estás esperando una comprobación previa o una cita, evita obtenerlo demasiado pronto. Para la vía digital debes tenerlo antes de presentar la solicitud de canje. No confundas su validez de ",
          { fact: "number.medicalReportValidityDays" },
          " días con el plazo de reconocimiento de tu permiso extranjero.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-MED-90" }, { id: "DGT-DIGITAL" }] },
    ],
    related: ["exchange", "exchange-documents", "exchange-cost", "exchange-appointment"],
  },

  "provisional-licence": {
    guide: "provisional-licence",
    locale: "es",
    title: "¿Puedo conducir con el permiso provisional después del canje?",
    shortLabel: "Permiso provisional",
    description:
      "Qué permite la autorización provisional de la DGT tras canjear el carnet, cuánto dura y por qué no sirve para conducir fuera de España.",
    answer: [
      {
        kind: "p",
        text: [
          "Sí, una vez que la DGT te haya expedido una autorización provisional válida. Para el canje ucraniano, la DGT indica una validez de ",
          { fact: "duration.provisionalUkraine" },
          " dentro de España. Comprueba siempre la fecha y las categorías que figuran en tu documento.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-SEDE", label: "Consultar condiciones oficiales del canje" },
    body: [
      { kind: "h2", text: "No es lo mismo una solicitud que un permiso" },
      {
        kind: "p",
        text: [
          "El justificante de cita, el correo de verificación y la solicitud pendiente no son por sí solos autorizaciones para conducir. Si tu permiso extranjero ya no está reconocido, no conduzcas hasta contar con una autorización válida. Consulta la ",
          { guide: "hub", text: "guía de tu país" },
          " para excepciones, incluida la protección temporal de ",
          { guide: "ukraine", text: "Ucrania" },
          ".",
        ],
      },
      { kind: "cite", refs: [{ id: "RGC" }, { id: "EU-UA" }] },
      { kind: "h2", text: "¿Puedo salir de España conduciendo?" },
      {
        kind: "p",
        text: [
          "No con el permiso provisional español por sí solo. Antes de viajar, consulta a la DGT y al país de destino qué documentación válida necesitas. No presupongas que un permiso internacional resolverá tu caso.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }] },
      { kind: "h2", text: "¿Y si caduca antes de recibir la tarjeta?" },
      {
        kind: "p",
        text: [
          "Consulta el ",
          { guide: "exchange-status", text: "estado de expedición" },
          " y contacta con la oficina que tramitó el canje. No conduzcas amparándote en un provisional caducado. Las condiciones para trabajar profesionalmente como conductor son distintas y no se evalúan aquí.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-TRACK" }, { id: "DGT-UA" }] },
    ],
    related: ["exchange", "exchange-status", "exchange-appointment", "ukraine"],
  },

  "exchange-status": {
    guide: "exchange-status",
    locale: "es",
    title: "Cómo consultar el estado del canje y saber si mi carnet está listo",
    shortLabel: "Estado del canje",
    description:
      "Comprueba el estado de fabricación y envío de tu permiso español en la DGT y qué hacer si no llega.",
    answer: [
      {
        kind: "p",
        text: [
          "Cuando el canje ha concluido y se está expidiendo el permiso español, puedes consultar su estado en la sede electrónica de la DGT. Para la consulta online necesitas NIF/NIE y fecha de nacimiento. Introdúcelos únicamente en el servicio oficial.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-TRACK" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-TRACK", label: "Consultar estado de mi permiso" },
    body: [
      { kind: "h2", text: "¿Sigue pendiente la comprobación o la solicitud?" },
      {
        kind: "p",
        text: [
          "Si aún no se ha aprobado el canje, revisa el procedimiento de solicitud y las comunicaciones de la DGT. La consulta de fabricación y envío no sustituye el seguimiento de la solicitud inicial.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-DIGITAL" }, { id: "DGT-TRACK" }] },
      { kind: "h2", text: "¿Cuándo llegará el carnet físico?" },
      {
        kind: "p",
        text: [
          "La DGT indica como plazo habitual alrededor de ",
          { fact: "duration.deliveryEstimate" },
          " para recibirlo por correo una vez solicitada su expedición. Es orientativo, no incluye toda la espera anterior y no está garantizado.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-TRACK-INFO" }] },
      { kind: "h2", text: "Si no llega" },
      {
        kind: "p",
        text: [
          "Si el estado indica que se envió a Correos hace más de ",
          { fact: "duration.correosFollowUp" },
          " y no lo has recibido, contacta con quien tramitó tu canje, normalmente la Jefatura de Tráfico. Si tu ",
          { guide: "provisional-licence", text: "provisional" },
          " está próximo a caducar, consulta a la DGT antes de seguir conduciendo.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-TRACK-INFO" }, { id: "DGT-UA" }] },
    ],
    related: ["exchange", "provisional-licence", "exchange-appointment", "ukraine"],
  },
};
