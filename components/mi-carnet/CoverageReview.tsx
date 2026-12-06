"use client";
import {
  accountButton,
  accountInput,
} from "@/components/accounts/AccountShell";
import { type Journey, journeyStructure } from "@/lib/mi-carnet/schema";
export function CoverageReview({
  journey,
  busy,
  onSave,
  onDirty,
}: {
  journey: Journey;
  busy: boolean;
  onSave: (j: Journey) => Promise<boolean>;
  onDirty: () => void;
}) {
  return (
    <details className="rounded-card border border-border p-4">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">
        Revisar si mis datos están completos
      </summary>
      <form
        className="mt-3 space-y-4"
        onChange={onDirty}
        onSubmit={async (event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const reviewed_at = new Date().toISOString();
          const next = journeyStructure.parse({
            ...journey,
            expense_coverage: { state: data.get("expense"), reviewed_at },
            practice_coverage: { state: data.get("practice"), reviewed_at },
          });
          await onSave(next);
        }}
      >
        <fieldset disabled={busy} className="space-y-5 min-w-0">
          <p>
            «Completo» significa que has incluido todo lo conocido para este
            recorrido hasta ahora. No significa que los importes o las fechas
            sean exactos. Al añadir o cambiar registros tendrás que revisarlo de
            nuevo.
          </p>
          {(["expense", "practice"] as const).map((dimension) => (
            <label key={dimension} className="block space-y-2">
              <span>
                {dimension === "expense"
                  ? "¿Están incluidos todos los pagos y devoluciones?"
                  : "¿Están incluidas todas las prácticas?"}
              </span>
              <select
                name={dimension}
                defaultValue={
                  dimension === "expense"
                    ? journey.expense_coverage.state
                    : journey.practice_coverage.state
                }
                className={accountInput}
              >
                <option value="unknown">No lo sé</option>
                <option value="partial">Solo una parte</option>
                <option value="complete">Sí, están todos</option>
              </select>
            </label>
          ))}
          <button type="submit" className={accountButton} disabled={busy}>
            Confirmar revisión
          </button>
        </fieldset>
      </form>
    </details>
  );
}
