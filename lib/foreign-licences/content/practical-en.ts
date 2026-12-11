import type { GuideEdition, PracticalGuideId } from "../types";

/**
 * English practical guides (Wave 2 brief §4). Same conventions as
 * practical-es.ts. Spanish portal labels carry lang="es".
 */
export const EN_PRACTICAL_EDITIONS: Record<PracticalGuideId, GuideEdition> = {
  "exchange-appointment": {
    guide: "exchange-appointment",
    locale: "en",
    title: "How to book a DGT driving licence exchange appointment in Spain",
    shortLabel: "Exchange appointment",
    description:
      "Digital exchange or DGT appointment: how to apply, when a reference code is needed and what to do if appointments are unavailable.",
    answer: [
      {
        kind: "p",
        text: [
          "Before looking for appointments, see whether you can start online. The digital service for agreement countries lets you apply without booking the initial appointment yourself. The issuing country determines your route.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-DIGITAL" }, { id: "DGT-SEDE" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-SEDE", label: "Find the official procedure for your country" },
    secondaryCta: { kind: "official", source: "DGT-APPOINT", label: "Appointment portal" },
    body: [
      { kind: "h2", text: "Applying online" },
      {
        kind: "p",
        text: [
          "Use ",
          { term: "Cl@ve" },
          ", a digital certificate or an authorised representative. For Moroccan and Colombian licences, wait for the preliminary verification and the reference code. For Argentina, Peru, Ukraine and the UK, the digital application can start without that preliminary code; licence checks still apply.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-DIGITAL" }] },
      {
        kind: "p",
        text: [
          "Prepare the ",
          { guide: "exchange-documents", text: "documents" },
          " and ",
          { guide: "medical-examination", text: "medical report" },
          ", apply and pay the fee. Follow the DGT's instructions for handing over the original and collecting provisional authorisation.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-DIGITAL" }] },
      { kind: "h2", text: "If you need an in-person appointment" },
      {
        kind: "p",
        text: [
          "Open the official instructions for your issuing country and follow its appointment link. Ukraine has a dedicated exchange appointment route (",
          { term: "cita canje UA", lang: "es" },
          "); 060 is another official contact option. Keep the confirmation and check the requested documents. Check the rules before changing an appointment or office.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "DGT-SEDE" }] },
      { kind: "h2", text: "Useful Spanish portal terms" },
      {
        kind: "dl",
        items: [
          { term: "Canje de permisos", definition: ["licence exchange"] },
          { term: "Pedir cita", definition: ["book an appointment"] },
          { term: "Aceptada", definition: ["accepted verification, where applicable, not a granted licence"] },
          { term: "Rechazada", definition: ["rejected verification, ask DGT what to do"] },
          { term: "Localizador", definition: ["reference code"] },
          { term: "Mis citas", definition: ["my appointments"] },
          { term: "Descargar justificante", definition: ["download confirmation"] },
          { term: "Subsanar", definition: ["correct or supplement an application"] },
        ],
      },
      { kind: "p", text: ["These terms help you navigate; the precise interface may differ."] },
      { kind: "cite", refs: [{ id: "DGT-DIGITAL" }] },
      { kind: "h2", text: "No appointments available?" },
      {
        kind: "p",
        text: [
          "Check the official alternatives and offices offered for your procedure. We cannot guarantee release times or waiting periods. For Ukrainian exchanges, cancelling an appointment can mean starting again and repeating verification. Avoid paid appointment resellers and never share login credentials with strangers.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }] },
    ],
    related: ["exchange", "exchange-documents", "medical-examination", "exchange-cost", "exchange-status", "ukraine"],
  },

  "ukraine-verification": {
    guide: "ukraine-verification",
    locale: "en",
    title: "Ukrainian driving licence not found in the database: what to do",
    shortLabel: "Ukrainian licence verification",
    description:
      "Check your Ukrainian driving licence in the official register and learn how to request confirmation or correct missing records from Spain.",
    answer: [
      {
        kind: "p",
        text: [
          "A missing online record is not proof that a Ukrainian licence is invalid. Ukraine's Ministry of Internal Affairs explains that records for some licences issued before ",
          { fact: "year.ukraine.incompleteRecordsBefore" },
          " may be absent or incomplete.",
        ],
      },
      { kind: "cite", refs: [{ id: "UA-CONFIRM" }] },
    ],
    primaryCta: { kind: "official", source: "UA-VERIFY", label: "Check my Ukrainian licence" },
    body: [
      { kind: "h2", text: "1. Check the details" },
      {
        kind: "p",
        text: [
          "Use the official MVS Main Service Centre verification service. Double-check the details you enter. This personal check does not replace the DGT's verification.",
        ],
      },
      { kind: "cite", refs: [{ id: "UA-VERIFY" }, { id: "DGT-UA" }] },
      { kind: "h2", text: "2. Correct incomplete records" },
      {
        kind: "p",
        text: [
          "Read the official correction instructions and open the Driver's Account (",
          { term: "Кабінет водія", lang: "uk" },
          "). Request an update following those instructions. Not every problem can be resolved remotely.",
        ],
      },
      { kind: "cite", refs: [{ id: "UA-UPDATE" }, { id: "UA-ACCOUNT" }] },
      { kind: "h2", text: "3. Obtain official confirmation from Spain" },
      {
        kind: "p",
        text: [
          "The MVS provides an electronic citizen-request route to its main or regional service centres for confirmation of licence records. Look for ",
          { term: "Публічна інформація", lang: "uk" },
          " (public information), then ",
          { term: "Електронне звернення громадян", lang: "uk" },
          " (electronic citizen request). Read the current requirements before sending documents. Ask DGT whether it needs this confirmation and whether an apostille or translation is necessary.",
        ],
      },
      { kind: "cite", refs: [{ id: "UA-CONFIRM" }] },
      { kind: "h2", text: "4. Before driving or exchanging" },
      {
        kind: "p",
        text: [
          "Ask the DGT what evidence it accepts. An online search result does not by itself determine recognition in Spain. Our ",
          { guide: "ukraine", text: "Ukraine guide" },
          " explains temporary protection, expired licences and loss or theft. Use official channels for personal documents.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "EU-UA" }] },
    ],
    related: ["ukraine", "exchange-appointment", "exchange-documents", "provisional-licence"],
  },

  "exchange-documents": {
    guide: "exchange-documents",
    locale: "en",
    title: "Documents needed to exchange a foreign driving licence in Spain",
    shortLabel: "Exchange documents",
    description:
      "Prepare your category B exchange documents using an interactive checklist and official DGT guidance.",
    answer: [
      {
        kind: "p",
        text: [
          "For an ordinary car licence exchange, prepare identification, residence evidence, your foreign licence, medical report and application. Additional evidence depends on the issuing country and circumstances. This checklist helps preparation; it is not an eligibility decision.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-UA" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-SEDE", label: "Check official requirements" },
    body: [
      { kind: "tool", tool: "exchange-checklist" },
      { kind: "h2", text: "Requirements that vary" },
      {
        kind: "p",
        text: [
          "Check whether you need evidence of your residence when the licence was issued, a certificate from the issuing authority or verification. Bring the required originals and form for an in-person procedure. For online applications, prepare readable copies and retain originals.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-DIGITAL" }] },
      { kind: "h2", text: "Do I need a photograph?" },
      {
        kind: "p",
        text: [
          "DGT may reuse a valid photograph it already holds. If a new one is requested, follow the instructions for your procedure. Do not assume two photographs are always required.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA-CURRENT" }] },
      { kind: "h2", text: "Country-specific cases" },
      {
        kind: "p",
        text: [
          "See our ",
          { guide: "argentina", text: "Argentina guide" },
          " for the apostilled certificate and our ",
          { guide: "ukraine", text: "Ukraine guide" },
          " for residence documents and lost/stolen licence exceptions. For other countries, check the corresponding official route. If DGT requests additional information, supply it through the official channel.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-UA" }] },
    ],
    related: ["exchange", "exchange-appointment", "medical-examination", "exchange-cost", "argentina", "ukraine"],
  },

  "exchange-cost": {
    guide: "exchange-cost",
    locale: "en",
    title: "How much does a driving licence exchange cost in Spain?",
    shortLabel: "Exchange cost",
    description:
      "DGT fee 2.3, medical examination and other expenses: estimate the cost of a category B exchange without additional tests.",
    answer: [
      {
        kind: "p",
        text: [
          "The DGT fee for an exchange without additional tests is ",
          { fact: "fee.exchange" },
          ". Medical checks, other documents and travel are separate. Your overall cost depends on what you need.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }, { id: "DGT-UA" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-SEDE", label: "Official fees and procedure" },
    body: [
      { kind: "tool", tool: "exchange-cost-calculator" },
      { kind: "h2", text: "What to budget for" },
      {
        kind: "p",
        text: [
          "Ask an ",
          { guide: "medical-examination", text: "authorised medical centre" },
          " for its price. Include translations, certificates, apostilles or travel only where needed. This guide does not establish a standard medical examination price.",
        ],
      },
      { kind: "h2", text: "Paying the fee" },
      {
        kind: "p",
        text: [
          "Follow the payment instructions in the digital application. Where payment at a traffic office is available, use a bank card, not cash. Keep the receipt if you have already paid.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "DGT-SEDE" }] },
      { kind: "h2", text: "If an agreement does not apply or tests are required" },
      {
        kind: "p",
        text: [
          "This estimate covers exchanges without additional tests only. If your licence is not exchangeable, see our ",
          { guide: "no-agreement", text: "Spanish category B guide" },
          ". Professional licences can involve different fees and requirements.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-SEDE" }] },
    ],
    related: ["exchange", "exchange-documents", "medical-examination", "no-agreement"],
  },

  "medical-examination": {
    guide: "medical-examination",
    locale: "en",
    title: "Medical examination for a driving licence exchange in Spain",
    shortLabel: "Medical examination",
    description:
      "Find an authorised medical centre, understand the Group I fitness report and its 90-day validity before exchanging a car licence.",
    answer: [
      {
        kind: "p",
        text: [
          "An ordinary car exchange without additional tests requires a Group I medical fitness report from an authorised centre. It is valid for ",
          { fact: "number.medicalReportValidityDays" },
          " days.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "DGT-MED-90" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-MED", label: "Find authorised medical centres" },
    body: [
      { kind: "h2", text: "Finding a centre" },
      {
        kind: "p",
        text: [
          "Use the DGT directory and ask the centre for its price and appointment availability. Useful Spanish search terms include ",
          { term: "centro de reconocimiento de conductores", lang: "es" },
          " and ",
          { term: "certificado médico conductores", lang: "es" },
          ". Make sure the centre is authorised.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-MED" }] },
      { kind: "h2", text: "What to request" },
      {
        kind: "p",
        text: [
          "Say that you are exchanging a foreign category B driving licence. Ask what identification and documentation to bring, and whether to bring anything you normally use for driving, such as glasses. The centre assesses physical, mental and coordination fitness and processes the report under DGT procedures.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-MED-REPORT" }] },
      { kind: "h2", text: "When to obtain the report" },
      {
        kind: "p",
        text: [
          "It must remain valid when you submit the application. Avoid getting it too early while waiting for verification or an appointment. For digital exchange, obtain it before applying. The ",
          { fact: "number.medicalReportValidityDays" },
          "-day validity is separate from the period during which your foreign licence is recognised.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-MED-90" }, { id: "DGT-DIGITAL" }] },
    ],
    related: ["exchange", "exchange-documents", "exchange-cost", "exchange-appointment"],
  },

  "provisional-licence": {
    guide: "provisional-licence",
    locale: "en",
    title: "Can I drive with a provisional licence after exchanging my driving licence?",
    shortLabel: "Provisional licence",
    description:
      "What DGT provisional driving authorisation allows, how long it lasts after exchange and why it is not valid for driving outside Spain.",
    answer: [
      {
        kind: "p",
        text: [
          "Yes, once DGT has issued valid provisional authorisation. For Ukrainian exchanges, DGT specifies ",
          { fact: "duration.provisionalUkraine" },
          " within Spain. Check the expiry date and categories printed on your own document.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-SEDE", label: "Check official exchange conditions" },
    body: [
      { kind: "h2", text: "An application is not a driving licence" },
      {
        kind: "p",
        text: [
          "An appointment receipt, verification email or pending application does not itself authorise driving. If your foreign licence is no longer recognised, do not drive until you have valid authorisation. See the ",
          { guide: "hub", text: "issuing-country guide" },
          " for exceptions such as ",
          { guide: "ukraine", text: "Ukrainian temporary protection" },
          ".",
        ],
      },
      { kind: "cite", refs: [{ id: "RGC" }, { id: "EU-UA" }] },
      { kind: "h2", text: "Can I drive abroad?" },
      {
        kind: "p",
        text: [
          "Not on the Spanish provisional authorisation alone. Before travelling, check with DGT and the destination country what valid documents are needed. Do not assume an international permit will resolve your circumstances.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }] },
      { kind: "h2", text: "What if it expires before the card arrives?" },
      {
        kind: "p",
        text: [
          "Check ",
          { guide: "exchange-status", text: "issuance status" },
          " and contact the office handling the exchange. Do not drive on an expired provisional document. Professional driving has separate requirements and is outside this guide.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-TRACK" }, { id: "DGT-UA" }] },
    ],
    related: ["exchange", "exchange-status", "exchange-appointment", "ukraine"],
  },

  "exchange-status": {
    guide: "exchange-status",
    locale: "en",
    title: "How to check your driving licence exchange and delivery status in Spain",
    shortLabel: "Exchange status",
    description:
      "Use the official DGT status checker to see whether your Spanish licence is being issued or delivered, and what to do if it does not arrive.",
    answer: [
      {
        kind: "p",
        text: [
          "Once the exchange has been completed and the Spanish licence is being issued, use the DGT's status service. The online enquiry requires your NIF/NIE and date of birth. Enter those details only on the official site.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-TRACK" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-TRACK", label: "Check my licence status" },
    body: [
      { kind: "h2", text: "Still waiting for verification or approval?" },
      {
        kind: "p",
        text: [
          "If the exchange has not yet been approved, check your application route and DGT communications. The card-production and delivery tracker does not replace tracking the initial application.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-DIGITAL" }, { id: "DGT-TRACK" }] },
      { kind: "h2", text: "When will the plastic card arrive?" },
      {
        kind: "p",
        text: [
          "DGT's usual estimate is roughly ",
          { fact: "duration.deliveryEstimate" },
          " for postal delivery once issuance has been requested. It is not guaranteed and does not include earlier verification or appointment waits.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-TRACK-INFO" }] },
      { kind: "h2", text: "If it has not arrived" },
      {
        kind: "p",
        text: [
          "If the status shows dispatch to Correos more than ",
          { fact: "duration.correosFollowUp" },
          " ago, contact the office that handled your exchange. If your ",
          { guide: "provisional-licence", text: "provisional authorisation" },
          " is nearing expiry, ask the DGT before continuing to drive.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-TRACK-INFO" }, { id: "DGT-UA" }] },
    ],
    related: ["exchange", "provisional-licence", "exchange-appointment", "ukraine"],
  },
};
