"use client";

import { useEffect, useRef, useState } from "react";
import { resolveEntryPoint } from "@/lib/analytics/entryContext";
import { beginAttemptScope } from "@/lib/analytics/client";
import { createOpaqueId } from "@/lib/analytics/ids";
import { trackToolCompleted, trackToolStarted } from "@/lib/analytics/events";
import {
  evaluateTrailerEligibility,
  formatKg,
  parseMassKg,
  type TrailerEligibilityLevel,
  type TrailerEligibilityResult,
} from "@/lib/permiso-b/trailerEligibility";

const fieldClass =
  "mt-1.5 w-full rounded-control border border-border-strong bg-background px-3 py-2.5 text-base text-foreground tabular-nums placeholder:text-muted-foreground/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const fieldErrorClass =
  "mt-1.5 w-full rounded-control border border-danger bg-background px-3 py-2.5 text-base text-foreground tabular-nums placeholder:text-muted-foreground/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const labelClass = "block text-sm font-bold text-foreground";
const helpClass = "mt-1 block text-xs leading-relaxed text-muted-foreground";
const errorClass = "mt-1 block text-xs font-semibold leading-relaxed text-foreground";

/** A valid result must stay unchanged this long before it counts. */
const TOOL_RESULT_SETTLE_MS = 1500;

type ToolAttempt = { id: string; startedAt: number; completed: boolean };

type Verdict = {
  tone: string;
  headline: string;
  body: string;
};

function buildVerdict(
  level: TrailerEligibilityLevel,
  result: TrailerEligibilityResult,
  hasCode96: boolean,
  hasBe: boolean,
): Verdict {
  const combination = result.combinationMma;

  switch (level) {
    case "B":
      return {
        tone: "border-l-success",
        headline: "Te basta el permiso B",
        body:
          "La combinación entra en el B sin ninguna autorización adicional.",
      };
    case "CODE_96":
      return {
        tone: "border-l-primary-hover",
        headline: hasCode96 || hasBe
          ? "Código 96: ya lo tienes"
          : "Necesitas el código 96",
        body: hasCode96 || hasBe
          ? "El conjunto pasa de 3.500 kg, pero con la anotación del código 96 (o el B+E) puedes conducirlo."
          : "El remolque pasa de 750 kg y el conjunto supera los 3.500 kg del B. Con la prueba de maniobras o la formación del código 96 podrás conducirlo.",
      };
    case "BE":
      return {
        tone: "border-l-danger",
        headline: hasBe ? "B+E: ya lo tienes" : "Necesitas el B+E",
        body: hasBe
          ? "El conjunto pasa de 4.250 kg, pero el remolque no supera los 3.500 kg que cubre tu B+E."
          : `El conjunto suma ${combination === null ? "más de 4.250" : formatKg(combination)} kg, por encima de los 4.250 kg del código 96. El remolque sigue por debajo de 3.500 kg, así que necesitas el B+E.`,
      };
    case "C1E":
      return {
        tone: "border-l-danger",
        headline: "Necesitas el C1+E",
        body: `El remolque supera los 3.500 kg que cubre el B+E y el conjunto no pasa de 12.000 kg, así que la categoría es C1+E.`,
      };
    case "OUT_OF_SCOPE":
      return {
        tone: "border-l-danger",
        headline: "Este conjunto queda fuera de esta guía",
        body: `El remolque supera los 3.500 kg y el conjunto pasa de los 12.000 kg que cubre el C1+E con un vehículo del B. El C+E exige un vehículo tractor de categoría C, así que no se resuelve con un permiso B: hace falta una verificación especializada del conjunto y de la homologación del coche.`,
      };
    case "NOT_B":
      return {
        tone: "border-l-danger",
        headline: "Este vehículo queda fuera de esta calculadora",
        body:
          "El vehículo tractor pasa de 3.500 kg de MMA, así que el permiso B no lo cubre. El permiso que necesitas depende de la categoría del vehículo (C1 hasta 7.500 kg, C por encima) y de la MMA del remolque que quieras llevar: no se resuelve con esta calculadora. Confirma el caso con tu autoescuela o con la Jefatura de Tráfico.",
      };
    case "INCOMPLETE":
    default:
      return {
        tone: "border-l-border-strong",
        headline: "Introduce las dos masas",
        body:
          "Escribe la MMA del coche y la del remolque en kilos enteros, tal como figuran en sus fichas técnicas. El resultado se actualiza mientras escribes.",
      };
  }
}

export function TrailerCalculator() {
  const [carMma, setCarMma] = useState("");
  const [trailerMma, setTrailerMma] = useState("");
  const [hasCode96, setHasCode96] = useState(false);
  const [hasBe, setHasBe] = useState(false);

  const carInput = parseMassKg(carMma);
  const trailerInput = parseMassKg(trailerMma);

  const carMass = carInput.status === "ok" ? carInput.kg : null;
  const trailerMass = trailerInput.status === "ok" ? trailerInput.kg : null;

  const result = evaluateTrailerEligibility({
    carMma: carMass,
    trailerMma: trailerMass,
    hasCode96,
    hasBe,
  });

  const verdict = buildVerdict(result.level, result, hasCode96, hasBe);
  const isComplete = result.level !== "INCOMPLETE";

  const carInvalid = carInput.status === "invalid";
  const trailerInvalid = trailerInput.status === "invalid";

  const carDescribedBy = [
    "mma-coche-ayuda",
    carInvalid ? "mma-coche-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const trailerDescribedBy = [
    "mma-remolque-ayuda",
    trailerInvalid ? "mma-remolque-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

  // Tool analytics: no input values or weights are ever sent.
  const toolAttemptRef = useRef<ToolAttempt | null>(null);

  function noteInteraction() {
    if (toolAttemptRef.current) return;
    // Registered in the current consent period (see lib/analytics/client.ts).
    const attempt: ToolAttempt = { id: beginAttemptScope(createOpaqueId()), startedAt: Date.now(), completed: false };
    toolAttemptRef.current = attempt;
    trackToolStarted({
      tool_id: "trailer_eligibility",
      entry_point: resolveEntryPoint(window.location.pathname),
      tool_attempt_id: attempt.id,
    });
  }

  useEffect(() => {
    const attempt = toolAttemptRef.current;
    if (!isComplete || !attempt || attempt.completed) return;
    // Fires once per attempt after a valid result settles, not per keystroke.
    const timer = window.setTimeout(() => {
      if (attempt.completed || toolAttemptRef.current !== attempt) return;
      attempt.completed = true;
      trackToolCompleted({
        tool_id: "trailer_eligibility",
        tool_attempt_id: attempt.id,
        duration_seconds: Math.round((Date.now() - attempt.startedAt) / 1000),
      });
    }, TOOL_RESULT_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [isComplete, result.level, carMma, trailerMma, hasCode96, hasBe]);

  const reset = () => {
    // A new tool attempt starts only on the next interaction.
    toolAttemptRef.current = null;
    setCarMma("");
    setTrailerMma("");
    setHasCode96(false);
    setHasBe(false);
  };

  return (
    <div
      id="calculadora"
      className="scroll-mt-20 rounded-card border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-xl font-extrabold tracking-tight text-foreground">
            Calculadora de remolque
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Comprueba qué autorización de conducción necesitas para un conjunto
            concreto.
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          Restablecer
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="mma-coche" className={labelClass}>
            MMA del coche (kg)
          </label>
          <input
            id="mma-coche"
            name="mma-coche"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={carMma}
            onChange={(event) => {
              noteInteraction();
              setCarMma(event.target.value);
            }}
            placeholder="Ej. 2200"
            aria-describedby={carDescribedBy}
            aria-invalid={carInvalid || undefined}
            className={carInvalid ? fieldErrorClass : fieldClass}
          />
          <span id="mma-coche-ayuda" className={helpClass}>
            Apartado de masas de la ficha técnica o tarjeta ITV, en kilos
            enteros.
          </span>
          {carInvalid ? (
            <span id="mma-coche-error" className={errorClass}>
              {carInput.message}
            </span>
          ) : null}
        </div>

        <div>
          <label htmlFor="mma-remolque" className={labelClass}>
            MMA del remolque o caravana (kg)
          </label>
          <input
            id="mma-remolque"
            name="mma-remolque"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={trailerMma}
            onChange={(event) => {
              noteInteraction();
              setTrailerMma(event.target.value);
            }}
            placeholder="Ej. 1300"
            aria-describedby={trailerDescribedBy}
            aria-invalid={trailerInvalid || undefined}
            className={trailerInvalid ? fieldErrorClass : fieldClass}
          />
          <span id="mma-remolque-ayuda" className={helpClass}>
            La masa máxima del remolque, no lo que pesa cargado.
          </span>
          {trailerInvalid ? (
            <span id="mma-remolque-error" className={errorClass}>
              {trailerInput.message}
            </span>
          ) : null}
        </div>
      </div>

      <fieldset className="mt-5 border-0 p-0">
        <legend className="text-sm font-bold text-foreground">
          Autorizaciones que ya tienes
        </legend>
        <div className="mt-2 flex flex-col gap-2">
          <label className="flex min-h-11 items-center gap-2.5 text-sm text-foreground">
            <input
              type="checkbox"
              checked={hasCode96}
              onChange={(event) => {
                noteInteraction();
                setHasCode96(event.target.checked);
              }}
              className="h-4 w-4 shrink-0 accent-foreground"
            />
            Código 96 anotado en el permiso
          </label>
          <label className="flex min-h-11 items-center gap-2.5 text-sm text-foreground">
            <input
              type="checkbox"
              checked={hasBe}
              onChange={(event) => {
                noteInteraction();
                setHasBe(event.target.checked);
              }}
              className="h-4 w-4 shrink-0 accent-foreground"
            />
            Permiso B+E
          </label>
        </div>
      </fieldset>

      <div
        role="status"
        aria-live="polite"
        className={`mt-5 rounded-card border border-border border-l-4 bg-background p-4 sm:p-5 ${verdict.tone}`}
      >
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Resultado
        </p>
        <p className="mt-1 font-heading text-lg font-extrabold tracking-tight text-foreground">
          {verdict.headline}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-foreground">
          {verdict.body}
        </p>

        {isComplete && result.combinationMma !== null ? (
          <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Coche</dt>
              <dd className="font-semibold tabular-nums text-foreground">
                {carMass === null ? "—" : `${formatKg(carMass)} kg`}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Remolque</dt>
              <dd className="font-semibold tabular-nums text-foreground">
                {trailerMass === null ? "—" : `${formatKg(trailerMass)} kg`}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Conjunto</dt>
              <dd className="font-semibold tabular-nums text-foreground">
                {formatKg(result.combinationMma)} kg
              </dd>
            </div>
          </dl>
        ) : null}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        El resultado responde solo a qué permiso o autorización se exige según
        las masas máximas autorizadas. Usa la MMA (el máximo de la ficha
        técnica), no el peso real del vehículo en un momento dado. No comprueba
        los límites de homologación del vehículo tractor: la masa máxima
        remolcable y el resto de condiciones del conjunto están en el{" "}
        <abbr title="Reglamento General de Vehículos">RGV</abbr> (Real Decreto
        2822/1998, anexo IX) y en la ficha técnica del coche.
      </p>
    </div>
  );
}
