import type { Block, GuideEdition, Wave1GuideId, Inline, SourceId } from "../types";

/**
 * English editions. Copy is the supplied editorial text (brief §4); only
 * fees, dates and links are replaced by references to facts and sources.
 */

const recognition: Block[] = [
  { kind: "h2", text: "How long can I drive?" },
  {
    kind: "p",
    text: [
      "If your foreign licence meets Spain's recognition requirements, is valid and you meet the Spanish minimum age, you can generally use it for up to six months after establishing normal residence. If you cannot establish normal residence, the general rule refers to your lawful entry into Spain. Your immigration stay must remain lawful. Treaties and special situations may change these rules. Depending on the licence format, an official translation or an accompanying international driving permit may be needed.",
    ],
  },
  {
    kind: "p",
    text: [
      "Once recognition ends, stop driving on that foreign licence. This does not necessarily mean you have lost the right to apply for an exchange. Booking an appointment or submitting an application does not by itself extend the driving period.",
    ],
  },
  { kind: "cite", refs: [{ id: "RGC", articles: "21–23" }, { id: "DGT-VALID" }] },
];

function exchangeSteps(options: { procedure?: SourceId; extraDocs?: Inline[][] } = {}): Block[] {
  const openProcedure: Inline = options.procedure
    ? { source: options.procedure, text: "Open the DGT procedure for your issuing country." }
    : "Open the DGT procedure for your issuing country.";
  return [
    { kind: "h2", text: "What you need" },
    {
      kind: "ul",
      items: [
        ["Identity document and proof of residence in Spain."],
        ["Evidence of when you first obtained the licence and where you lived at that time."],
        ["Original foreign licence meeting the agreement's validity conditions."],
        ["Medical fitness report from an authorised driver examination centre (Group I for cars)."],
        ["DGT fee ", { fact: "feeCode.exchange" }, ": ", { fact: "fee.exchange" }, " for exchange without tests; other costs are separate."],
        ...(options.extraDocs ?? []),
        ["Additional documents if required by your country's procedure."],
      ],
    },
    { kind: "h2", text: "How to apply" },
    {
      kind: "ol",
      items: [
        [openProcedure, " If prior verification is required, request it and wait for confirmation."],
        [
          "Apply online with ",
          { term: "Cl@ve" },
          " or a digital certificate, through an authorised representative, or using the in-person procedure specified by the DGT. Pay the relevant fee.",
        ],
        [
          "Respond to requests for missing documents. Hand in your original licence at the specified traffic office to complete the exchange and obtain the provisional authorisation.",
        ],
      ],
    },
    {
      kind: "p",
      text: [
        "You can usually apply once you have established normal residence and meet the agreement's conditions, without waiting six months. The DGT decides your application; approval and delivery dates cannot be guaranteed.",
      ],
    },
    {
      kind: "cite",
      refs: [{ id: "RGC", articles: "22–23" }, { id: "DGT-SEDE" }, { id: "DGT-LIST" }, { id: "DGT-DIGITAL" }],
    },
  ];
}

export const EN_EDITIONS: Record<Wave1GuideId, GuideEdition> = {
  hub: {
    guide: "hub",
    locale: "en",
    title: "Driving in Spain with a foreign driving licence",
    shortLabel: "Foreign driving licence",
    description:
      "Moving to Spain or visiting? Whether your foreign driving licence can be used here, how long it may remain recognised and what you need to exchange it.",
    answer: [
      {
        kind: "p",
        text: [
          "Moving to Spain or visiting? Find out whether your driving licence can be used here, how long it may remain recognised and what you need to exchange it for a Spanish licence.",
        ],
      },
      {
        kind: "p",
        text: [
          { strong: ["Start with the country that issued your licence, not your nationality."] },
          " Ordinary EU/EEA licences are generally recognised while valid. Licences from outside the EU/EEA must meet recognition conditions and are normally subject to a six-month limit. Exceptions include eligible displaced people from Ukraine with temporary protection.",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "Choose the issuing country to see its exchange rules. If your country is not shown, consult the ",
          { source: "DGT-LIST", text: "official DGT list" },
          " and the ",
          { guide: "no-agreement", text: "guide for countries without an exchange agreement" },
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
    locale: "en",
    title: "How to exchange a foreign driving licence in Spain",
    shortLabel: "How exchange works",
    description:
      "The documents you need, how to apply to the DGT to exchange a foreign driving licence and the fee for an exchange without tests.",
    answer: [
      {
        kind: "p",
        text: [
          "An exchange gives you an equivalent Spanish licence when an applicable exchange route exists and you meet its conditions. Ordinary agreements usually allow a car licence (category B) to be exchanged without another driving test. Check the rules for the issuing country: not every foreign licence is exchangeable.",
        ],
      },
    ],
    body: exchangeSteps(),
    primaryCta: { kind: "official", source: "DGT-SEDE" },
    related: ["hub", "exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination", "provisional-licence", "exchange-status", "no-agreement", "eu"],
  },

  eu: {
    guide: "eu",
    locale: "en",
    title: "Driving in Spain with an EU or EEA driving licence",
    shortLabel: "EU and EEA",
    description:
      "An ordinary EU, Iceland, Liechtenstein or Norway licence is generally recognised in Spain while valid. When renewal is required and how a voluntary exchange works.",
    answer: [
      {
        kind: "p",
        text: [
          "An ordinary driving licence issued by an EU country, Iceland, Liechtenstein or Norway is generally recognised in Spain while valid. Moving here does not by itself require an exchange.",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "There is an important exception: if your car licence has unlimited validity or is valid for more than 15 years, the DGT requires renewal after two years of normal residence in Spain. If your licence expires while you live here, check the Spanish renewal procedure. A voluntary exchange of a valid European licence requires no test; the published fee is ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
      {
        kind: "p",
        text: [
          "Was your European licence issued in exchange for a non-EU licence? Do not assume the same rule applies: recognition may be limited when moving residence to another Member State. Check your circumstances with the DGT.",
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
    locale: "en",
    title: "Getting a Spanish driving licence when there is no exchange agreement",
    shortLabel: "No exchange agreement",
    description:
      "If your licence has no ordinary exchange route, when you will need a Spanish category B licence and which steps and fees are involved.",
    answer: [
      {
        kind: "p",
        text: [
          "If there is no ordinary exchange route for your licence, you will generally need to obtain a Spanish category B licence to drive after recognition of the foreign licence ends. The United States, mainland China and Russia do not appear in the ordinary exchange list we checked. This is not an automatic ban on driving during a visit: initial recognition depends on your actual licence and the applicable rules.",
        ],
      },
    ],
    body: [
      { kind: "h2", text: "Steps to obtain a Spanish car licence" },
      {
        kind: "p",
        text: [
          "Establish normal residence or, where the regulations allow, demonstrate at least six months of study-related stay in Spain. Meet the age and fitness requirements, obtain the medical report, apply for the tests and pass the theory and practical examinations. The DGT examination application fee is ",
          { fact: "fee.exam" },
          "; medical and training costs are separate.",
        ],
      },
      {
        kind: "p",
        text: [
          "Special procedures exist for certain professional drivers and diplomats, but these are not the ordinary private-car route. If you hold asylum, international protection or other special immigration documents, ask the DGT which evidence it accepts for your circumstances before paying or driving.",
        ],
      },
      { kind: "cite", refs: [{ id: "RGC", articles: "7, 21–24" }, { id: "DGT-LIST" }, { id: "DGT-NEW" }] },
    ],
    primaryCta: { kind: "practice" },
    secondaryCta: { kind: "official", source: "DGT-NEW" },
    related: ["hub", "exchange", "venezuela"],
  },

  ukraine: {
    guide: "ukraine",
    locale: "en",
    title: "Ukrainian driving licence in Spain: temporary protection and exchange",
    shortLabel: "Ukraine",
    description:
      "If your Ukrainian licence is recognised as valid and you have temporary protection, it can be used while that protection applies to you. When and how to exchange it.",
    answer: [
      {
        kind: "p",
        text: [
          { strong: ["Do you have temporary protection?"] },
          " If your Ukrainian licence is recognised as valid and you benefit from the protection covered by Regulation (EU) 2022/1280, it can be used while that protection continues to apply to you. The current EU extension runs until ",
          { fact: "date.ukraine.protectionUntil" },
          ". You do not need to exchange it simply because you have spent six months in Spain, or present a certified translation or international driving permit for this recognition.",
        ],
      },
      { kind: "cite", refs: [{ id: "EU-UA", articles: "3" }, { id: "EU-UA-END" }] },
    ],
    body: [
      {
        kind: "p",
        text: [
          "If you do not have that protection, or it ends for you, check ordinary foreign-licence conditions with the DGT. Ukrainian nationals do not all have the same legal status.",
        ],
      },
      { kind: "h2", text: "Can I exchange it for a Spanish licence?" },
      {
        kind: "p",
        text: [
          "Yes, if you meet the bilateral agreement's requirements. It has applied since ",
          { fact: "date.ukraine.agreement" },
          ". An ordinary exchange for a Spanish category ",
          { term: "B" },
          " car licence requires no test; the DGT fee is ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
      {
        kind: "p",
        text: [
          "The DGT distinguishes between residence documents. If you submit the receipt of a temporary-protection application or its decision, it requires six months to have elapsed since issue or since your documented entry into Spain. If you present a residence card, you do not have to wait six months from its issue. Licence verification is required in either case.",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-UA" }, { id: "DGT-LIST" }] },
      {
        kind: "p",
        text: [
          "Prepare your original licence, identity and residence documents, any evidence of dates requested, Group I medical report and the fee. ",
          { source: "DGT-UA", text: "Use the dedicated Ukraine exchange procedure" },
          " online or book a UA exchange appointment (060 or DGT website). Complete the exchange at the designated office and hand over the original. An application receipt is not a new driving licence.",
        ],
      },
      { kind: "h2", text: "What if my licence has expired or is lost?" },
      {
        kind: "p",
        text: [
          "Not all expired licences are automatically valid. Article 5 covers certain officially communicated Ukrainian validity extensions. If the document is lost or stolen, Article 6 provides for authorities to verify driving rights and potentially issue a replacement document. Check with the DGT before driving.",
        ],
      },
      { kind: "cite", refs: [{ id: "EU-UA", articles: "5–6" }] },
    ],
    primaryCta: { kind: "official", source: "DGT-UA" },
    related: ["hub", "exchange", "ukraine-verification", "exchange-appointment", "exchange-documents", "exchange-cost", "provisional-licence", "exchange-status", "eu"],
  },

  morocco: {
    guide: "morocco",
    locale: "en",
    title: "Exchanging a Moroccan driving licence in Spain",
    shortLabel: "Morocco",
    description:
      "Spain and Morocco have an exchange agreement: if your licence meets the requirements, it can be exchanged for a category B licence without a test, after Morocco verifies it.",
    answer: [
      {
        kind: "p",
        text: [
          { strong: ["Yes, there is an exchange agreement."] },
          " If your Moroccan licence meets the requirements, you can obtain an equivalent Spanish car licence without taking the driving test again. The agreement has applied since ",
          { fact: "date.morocco.agreement" },
          " and was amended in ",
          { fact: "year.morocco.amendment" },
          ". The DGT fee for an exchange without tests is ",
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
          "The distinctive feature of the online procedure is prior confirmation of the licence by Morocco. Request verification first; once confirmed, continue with the exchange. Finally, hand in the original licence at the designated DGT office. Response times are not guaranteed.",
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
    locale: "en",
    title: "Exchanging an Argentine driving licence in Spain",
    shortLabel: "Argentina",
    description:
      "An Argentine licence can be exchanged without a test if you meet the agreement's conditions. You need the apostilled certificate of validity, authenticity and driving licence history.",
    answer: [
      {
        kind: "p",
        text: [
          { strong: ["An exchange is available if you meet the agreement's conditions."] },
          " An equivalent Spanish car licence does not require another test. The agreement has applied since ",
          { fact: "date.argentina.agreement" },
          " and the fee for an exchange without tests is ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "The key additional document is the Argentine certificate of licence validity, authenticity and seniority, with a Hague apostille. Check how to obtain it from the authority that issued your licence. It is not the same as an international driving permit or a photocopy. Keep evidence of when you originally obtained the licence and where you lived at that time, even if it has since been renewed.",
        ],
      },
      { kind: "p", text: [{ source: "DGT-ARPE", text: "Use the DGT procedure for Argentina, Peru and Uruguay." }] },
      { kind: "cite", refs: [{ id: "DGT-LIST" }, { id: "DGT-ARPE" }] },
      ...recognition,
      ...exchangeSteps({
        procedure: "DGT-ARPE",
        extraDocs: [["Argentine certificate of licence validity, authenticity and seniority, with a Hague apostille."]],
      }),
    ],
    primaryCta: { kind: "official", source: "DGT-ARPE" },
    related: ["hub", "exchange", "peru", "exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination"],
  },

  colombia: {
    guide: "colombia",
    locale: "en",
    title: "Exchanging a Colombian driving licence in Spain",
    shortLabel: "Colombia",
    description:
      "A Colombian licence can be exchanged without a test if you meet the agreement's conditions, once Colombia has verified it. Steps, documents and fee.",
    answer: [
      {
        kind: "p",
        text: [
          "The exchange agreement has applied since ",
          { fact: "date.colombia.agreement" },
          ". If your Colombian licence meets its conditions, you can exchange it for a Spanish car licence without a test; the DGT fee is ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "In the online procedure, the DGT needs Colombia to verify the licence before you can submit the exchange application. Start the verification and wait for confirmation. Then apply and complete the process by surrendering the original at the designated office. If you have already been normally resident for more than six months, pending verification does not itself authorise driving.",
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
    locale: "en",
    title: "Exchanging a Peruvian driving licence in Spain",
    shortLabel: "Peru",
    description:
      "A Peruvian licence can be exchanged for a Spanish category B licence without a test if you meet the agreement's conditions. DGT procedure, documents and fee.",
    answer: [
      {
        kind: "p",
        text: [
          "The agreement with Peru has applied since ",
          { fact: "date.peru.agreement" },
          ". If you meet its conditions, exchange for an equivalent Spanish category ",
          { term: "B" },
          " licence requires no test. The fee for an exchange without tests is ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
    ],
    body: [
      {
        kind: "p",
        text: [
          "The DGT groups the Peruvian procedure with Argentina and Uruguay. ",
          { source: "DGT-ARPE", text: "Use that page" },
          " to prepare the original licence and evidence of residence and acquisition date. The apostilled certificate specifically required for Argentina should not be mistaken for a general Peruvian requirement. The DGT may request additional evidence to verify your licence.",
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
    locale: "en",
    title: "UK driving licence in Spain: validity and exchange after Brexit",
    shortLabel: "United Kingdom",
    description:
      "Under the 2023 agreement, eligible residents can exchange a UK licence without a test. The DVLA or DVA check code and expired licences explained.",
    answer: [
      {
        kind: "p",
        text: [
          "Under the ",
          { fact: "year.uk.agreement" },
          " agreement, eligible residents can exchange a UK licence for an equivalent Spanish car licence without taking a driving test. The agreement has applied since ",
          { fact: "date.uk.agreement" },
          ". For new residents, the ordinary rule is to drive on a recognised, valid licence for no more than six months after establishing normal residence. The fee for an exchange without tests is ",
          { fact: "fee.exchange" },
          ".",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-LIST" }, { id: "BOE-GB" }, { id: "GOV-GB" }] },
    ],
    body: [
      { kind: "h2", text: "Getting your driving licence check code" },
      {
        kind: "p",
        text: [
          "For Great Britain licences, obtain the ",
          { source: "GB-CODE", text: "DVLA check code" },
          ". For Northern Ireland licences, use the ",
          { source: "NI-CODE", text: "DVA service" },
          ". The DGT says this code is not required for Gibraltar. Supply it according to the ",
          { source: "DGT-GB", text: "DGT's UK exchange procedure" },
          ".",
        ],
      },
      { kind: "cite", refs: [{ id: "DGT-GB" }, { id: "GB-CODE" }, { id: "NI-CODE" }] },
      { kind: "h2", text: "Can I exchange an expired UK licence?" },
      {
        kind: "p",
        text: [
          "The agreement allows expired licences to be accepted if they were valid when you entered Spain. This is an exception for exchange, not permission to drive on an expired licence. Check the remaining requirements for residence, acquisition date and documentation.",
        ],
      },
      { kind: "cite", refs: [{ id: "BOE-GB" }, { id: "DGT-GB" }] },
      ...exchangeSteps({
        procedure: "DGT-GB",
        extraDocs: [
          ["DVLA (Great Britain) or DVA (Northern Ireland) check code; the DGT says it is not required for Gibraltar."],
        ],
      }),
    ],
    primaryCta: { kind: "official", source: "DGT-GB" },
    related: ["hub", "exchange", "exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination"],
  },

  venezuela: {
    guide: "venezuela",
    locale: "en",
    title: "Venezuelan driving licence in Spain: exchange agreement suspended",
    shortLabel: "Venezuela",
    description:
      "The ordinary exchange route for Venezuelan licences is suspended. Which initial recognition may still apply and how to obtain a Spanish licence.",
    answer: [
      {
        kind: "p",
        text: [
          { strong: ["The ordinary exchange route is suspended."] },
          " Spain suspended the ",
          { fact: "year.venezuela.agreement" },
          " agreement with effect from ",
          { fact: "date.venezuela.suspensionEffective" },
          ". The suspension was published in the BOE on ",
          { fact: "date.venezuela.suspensionPublished" },
          ". Venezuela is absent from the current DGT exchange list we checked. We have not confirmed an official reactivation.",
        ],
      },
      { kind: "cite", refs: [{ id: "BOE-VE" }, { id: "DGT-LIST" }] },
    ],
    body: [
      { kind: "h2", text: "Can I drive in the meantime?" },
      {
        kind: "p",
        text: [
          "The absence of an exchange agreement does not by itself rule out every form of initial recognition of a foreign licence. Check whether your licence meets Article 21 requirements: recognised format, validity, age and the applicable time limit. Normally the maximum is six months from normal residence or, where that residence cannot be established, from lawful entry. Do not assume a digital or PDF licence is recognised without checking with the DGT.",
        ],
      },
      { kind: "h2", text: "What can I do instead?" },
      {
        kind: "p",
        text: [
          "If no other issue or exchange route applies, you will need to obtain a Spanish licence through the required tests to continue driving after recognition ends. See our ",
          { guide: "no-agreement", text: "guide for countries without an exchange agreement" },
          ". Professional drivers have specific routes distinct from ordinary private-car exchange.",
        ],
      },
      { kind: "cite", refs: [{ id: "RGC", articles: "7, 21–24" }, { id: "DGT-NEW" }] },
    ],
    primaryCta: { kind: "practice" },
    related: ["hub", "no-agreement"],
  },
};
