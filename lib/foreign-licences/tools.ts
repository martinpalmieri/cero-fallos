import { FEES } from "./facts";

/**
 * Pure logic and copy for the two practical-guide tools (Wave 2 brief §3).
 * Nothing here touches the network, storage or analytics, and no value a
 * visitor enters ever leaves the component that holds it.
 */

export type ToolLocale = "es" | "en";

// ---------- Tool A: document checklist ----------

export const CHECKLIST_ITEM_IDS = [
  "identity",
  "residence",
  "original",
  "prior-residence",
  "medical",
  "application",
] as const;
export type ChecklistItemId = (typeof CHECKLIST_ITEM_IDS)[number];

export const CHECKLIST_COPY: Record<
  ToolLocale,
  {
    title: string;
    legend: string;
    items: Record<ChecklistItemId, string>;
    progress: (done: number, total: number) => string;
    copy: string;
    reset: string;
    completed: string;
    copied: string;
    copyFailed: string;
    remindersTitle: string;
    reminders: string[];
  }
> = {
  es: {
    title: "Tu lista de preparación",
    legend: "Documentos comunes del canje del permiso B",
    items: {
      identity: "Documento de identidad válido",
      residence: "Documentación de residencia que exige mi trámite",
      original: "Permiso original o excepción confirmada por la DGT",
      "prior-residence": "Prueba de cuándo y dónde obtuve el permiso, si procede",
      medical: "Informe de aptitud psicofísica del grupo I en vigor",
      application: "Solicitud y forma de pago o justificante de tasa",
    },
    progress: (done, total) => `${done} de ${total} preparados`,
    copy: "Copiar lista",
    reset: "Reiniciar",
    completed: "Lista preparada. Comprueba los requisitos de tu país antes de presentar la solicitud.",
    copied: "Lista copiada",
    copyFailed: "No se pudo copiar. Puedes seleccionar el texto de la lista.",
    remindersTitle: "Según tu país y tu trámite, revisa también",
    reminders: [
      "La verificación o los certificados que exija el país que expidió tu permiso.",
      "Una fotografía, solo si la DGT te la pide.",
      "La confirmación de la cita, si tu trámite la requiere.",
    ],
  },
  en: {
    title: "Your preparation checklist",
    legend: "Common documents for a category B exchange",
    items: {
      identity: "Valid identity document",
      residence: "Residence documents required for my procedure",
      original: "Original licence or an exception confirmed by DGT",
      "prior-residence": "Evidence of when and where I obtained my licence, if required",
      medical: "Valid Group I medical fitness report",
      application: "Application and payment method or fee receipt",
    },
    progress: (done, total) => `${done} of ${total} prepared`,
    copy: "Copy checklist",
    reset: "Reset",
    completed: "Checklist prepared. Check your country's requirements before applying.",
    copied: "Checklist copied",
    copyFailed: "Could not copy. You can select the checklist text.",
    remindersTitle: "Depending on your country and procedure, also check",
    reminders: [
      "Any verification or certificates required by the country that issued your licence.",
      "A photograph, only if DGT asks for one.",
      "Your appointment confirmation, if your procedure needs one.",
    ],
  },
};

/**
 * Plain text for the clipboard: one line per item, ✓ for prepared, ☐ for
 * not yet, then the country and procedure reminders, so the warnings travel
 * with the copied list.
 */
export function checklistPlainText(locale: ToolLocale, checked: ReadonlySet<ChecklistItemId>): string {
  const copy = CHECKLIST_COPY[locale];
  const lines = CHECKLIST_ITEM_IDS.map((id) => `${checked.has(id) ? "✓" : "☐"} ${copy.items[id]}`);
  const reminders = copy.reminders.map((reminder) => `- ${reminder}`);
  return [
    copy.title,
    copy.progress(checked.size, CHECKLIST_ITEM_IDS.length),
    "",
    ...lines,
    "",
    `${copy.remindersTitle}:`,
    ...reminders,
  ].join("\n");
}

/** Completion means every common item is marked prepared, not that DGT accepted anything. */
export function isChecklistComplete(checked: ReadonlySet<ChecklistItemId>): boolean {
  return CHECKLIST_ITEM_IDS.every((id) => checked.has(id));
}

// ---------- Tool B: cost calculator ----------

/** Per field, in cents (100,000 euros). */
export const MAX_AMOUNT_CENTS = 10_000_000;

/** DGT tasa 2.3, in integer cents, from the shared fact. */
export const EXCHANGE_FEE_CENTS = Math.round(FEES.exchange.amount * 100);

export type AmountInput =
  | { status: "empty" }
  | { status: "ok"; cents: number }
  | { status: "invalid" };

/**
 * Accepts "50", "50,5", "50.50", " 50 ". Rejects signs, thousands
 * separators ("1.000", "1,000.50"), more than two decimals, exponents,
 * spaces inside the number and amounts above the cap. Never coerces.
 */
export function parseAmount(raw: string): AmountInput {
  const value = raw.trim();
  if (value === "") return { status: "empty" };
  const match = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(value);
  if (!match) return { status: "invalid" };
  const euros = Number(match[1]);
  const fraction = match[2] ?? "";
  const cents = euros * 100 + (fraction === "" ? 0 : Number(fraction.padEnd(2, "0")));
  if (!Number.isSafeInteger(cents) || cents > MAX_AMOUNT_CENTS) return { status: "invalid" };
  return { status: "ok", cents };
}

export type CostEstimate =
  | { status: "waiting" }
  | { status: "invalid" }
  | { status: "ok"; totalCents: number };

/**
 * Total = official fee + medical + optional extras, in integer cents. The
 * total exists only once a valid medical amount (zero allowed) is entered
 * and the optional field is blank or valid.
 */
export function estimateCost(medicalRaw: string, extrasRaw: string): CostEstimate {
  const medical = parseAmount(medicalRaw);
  const extras = parseAmount(extrasRaw);
  if (medical.status === "invalid" || extras.status === "invalid") return { status: "invalid" };
  if (medical.status === "empty") return { status: "waiting" };
  const extrasCents = extras.status === "ok" ? extras.cents : 0;
  return { status: "ok", totalCents: EXCHANGE_FEE_CENTS + medical.cents + extrasCents };
}

export function formatEuroCents(cents: number, locale: ToolLocale): string {
  return new Intl.NumberFormat(locale === "es" ? "es-ES" : "en-GB", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export const CALCULATOR_COPY: Record<
  ToolLocale,
  {
    title: string;
    fee: string;
    medical: string;
    medicalHelp: string;
    extras: string;
    total: string;
    invalid: string;
    reset: string;
    scope: string;
  }
> = {
  es: {
    title: "Calcula tu presupuesto de canje",
    fee: `Tasa DGT ${FEES.exchange.tariffCode}`,
    medical: "Reconocimiento médico (€)",
    medicalHelp: "Introduce el precio que te ha dado el centro médico",
    extras: "Otros gastos (€) · opcional",
    total: "Total estimado",
    invalid: "Introduce un importe válido, sin separadores de miles y con hasta dos decimales",
    reset: "Reiniciar",
    scope:
      "Estimación orientativa para un canje del permiso B sin pruebas adicionales. No es el importe que cobrará la DGT y no incluye exámenes ni permisos profesionales.",
  },
  en: {
    title: "Estimate your exchange costs",
    fee: `DGT fee ${FEES.exchange.tariffCode}`,
    medical: "Medical examination (€)",
    medicalHelp: "Enter the price quoted by your medical centre",
    extras: "Other expenses (€) · optional",
    total: "Estimated total",
    invalid: "Enter a valid amount, with up to two decimal places and no thousands separators",
    reset: "Reset",
    scope:
      "An indicative estimate for a category B exchange without additional tests. It is not the amount DGT will charge and excludes exams and professional licences.",
  },
};
