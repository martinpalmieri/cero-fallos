"use client";

import { useState } from "react";
import { useToolAttempt } from "@/components/foreign-licence/useToolAttempt";
import { formatFee } from "@/lib/foreign-licences/facts";
import {
  CALCULATOR_COPY,
  EXCHANGE_FEE_CENTS,
  estimateCost,
  formatEuroCents,
  parseAmount,
  type ToolLocale,
} from "@/lib/foreign-licences/tools";

const inputClass =
  "mt-1.5 w-full rounded-control border bg-background px-3 py-2.5 text-base text-foreground tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/**
 * Tool B: category B exchange cost estimate. The fee comes from the shared
 * fact; the visitor's amounts stay in this component (integer cents) and
 * are never stored or sent. No autofocus, so no keyboard pops up on load.
 */
export function ExchangeCostCalculator({ locale }: { locale: ToolLocale }) {
  const copy = CALCULATOR_COPY[locale];
  const [medical, setMedical] = useState("");
  const [extras, setExtras] = useState("");
  const estimate = estimateCost(medical, extras);
  const { noteInteraction, resetAttempt } = useToolAttempt("exchange_cost_calculator", estimate.status === "ok");
  const idPrefix = `canje-coste-${locale}`;
  const medicalInvalid = parseAmount(medical).status === "invalid";
  const extrasInvalid = parseAmount(extras).status === "invalid";

  function reset() {
    resetAttempt();
    setMedical("");
    setExtras("");
  }

  function field(
    key: "medical" | "extras",
    label: string,
    value: string,
    setValue: (next: string) => void,
    invalid: boolean,
    help?: string,
  ) {
    const id = `${idPrefix}-${key}`;
    const describedBy = [help ? `${id}-ayuda` : null, invalid ? `${id}-error` : null].filter(Boolean).join(" ");
    return (
      <div>
        <label htmlFor={id} className="block text-sm font-bold text-foreground">
          {label}
        </label>
        <input
          id={id}
          name={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(event) => {
            noteInteraction();
            setValue(event.target.value);
          }}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy || undefined}
          className={`${inputClass} ${invalid ? "border-danger" : "border-border-strong"}`}
        />
        {help ? (
          <span id={`${id}-ayuda`} className="mt-1 block text-xs leading-relaxed text-muted-foreground">
            {help}
          </span>
        ) : null}
        {invalid ? (
          <span id={`${id}-error`} className="mt-1 block text-xs font-semibold leading-relaxed text-danger">
            {copy.invalid}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <section
      id="calculadora-canje"
      aria-labelledby={`${idPrefix}-titulo`}
      className="scroll-mt-20 rounded-card border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 id={`${idPrefix}-titulo`} className="font-heading text-xl font-extrabold leading-snug text-foreground">
          {copy.title}
        </h2>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          {copy.reset}
        </button>
      </div>

      <dl className="mt-4 flex items-baseline justify-between gap-4 border-b border-border pb-3 text-base">
        <dt className="text-foreground">{copy.fee}</dt>
        <dd className="font-semibold tabular-nums text-foreground">{formatFee(EXCHANGE_FEE_CENTS / 100, locale)}</dd>
      </dl>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {field("medical", copy.medical, medical, setMedical, medicalInvalid, copy.medicalHelp)}
        {field("extras", copy.extras, extras, setExtras, extrasInvalid)}
      </div>

      <div role="status" className="mt-5 rounded-card border border-border border-s-4 border-s-primary bg-background p-4">
        <p className="text-sm font-bold text-muted-foreground">{copy.total}</p>
        <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums text-foreground">
          {estimate.status === "ok" ? formatEuroCents(estimate.totalCents, locale) : "—"}
        </p>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{copy.scope}</p>
    </section>
  );
}
