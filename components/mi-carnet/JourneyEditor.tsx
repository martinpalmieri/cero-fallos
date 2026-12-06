"use client";
import { useState } from "react";
import {
  accountInput,
  accountButton,
} from "@/components/accounts/AccountShell";
import { DateField, readDate } from "./DateField";
import { type Journey, validateJourney } from "@/lib/mi-carnet/schema";
export function JourneyEditor({
  journey,
  isNew,
  busy,
  onDirty,
  onSave,
  onCancel,
}: {
  journey: Journey;
  isNew: boolean;
  busy: boolean;
  onDirty: () => void;
  onSave: (j: Journey) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [error, setError] = useState("");
  return (
    <section className="rounded-card border border-border bg-surface p-4 sm:p-6">
      <h2 className="mb-5 text-xl font-bold">
        {isNew ? "Empieza tu recorrido" : "Tu recorrido"}
      </h2>
      <form
        className="space-y-5"
        onChange={onDirty}
        onSubmit={async (event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const next = {
            ...journey,
            status: data.get("status"),
            mode: data.get("mode"),
            province: data.get("province") || null,
            municipality: data.get("municipality") || null,
            started: readDate(data, "started"),
            obtained: readDate(data, "obtained"),
          };
          if (
            !isNew &&
            next.status !== journey.status &&
            !window.confirm(
              "¿Confirmas el nuevo estado de este recorrido? Los datos se conservarán.",
            )
          )
            return;
          const parsed = validateJourney(next);
          if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Revisa los datos.");
            return;
          }
          await onSave(parsed.data);
        }}
      >
        <fieldset disabled={busy} className="space-y-5 min-w-0">
          <label className="block space-y-2">
            <span className="font-semibold">¿En qué punto estás?</span>
            <select
              className={accountInput}
              name="status"
              defaultValue={journey.status}
            >
              <option value="active">Estoy sacándome el carnet</option>
              <option value="completed">Ya tengo el carnet</option>
              <option value="abandoned">
                Archivar un recorrido abandonado
              </option>
            </select>
          </label>
          <label className="block space-y-2">
            <span className="font-semibold">Cómo te preparas</span>
            <select
              className={accountInput}
              name="mode"
              defaultValue={journey.mode}
            >
              <option value="unknown">Todavía no lo sé</option>
              <option value="school">Autoescuela</option>
              <option value="independent">Por libre</option>
              <option value="mixed">Combinando ambas opciones</option>
            </select>
          </label>
          <p className="text-sm text-muted-foreground">
            Permiso B. Indica dónde realizas este recorrido si lo sabes. Es una
            ubicación sin verificar; no la usamos para inferir la autoescuela ni
            el centro de examen.
          </p>
          <label className="block space-y-2">
            Provincia (opcional)
            <input
              className={accountInput}
              name="province"
              maxLength={120}
              defaultValue={journey.province ?? ""}
            />
          </label>
          <label className="block space-y-2">
            Municipio (opcional)
            <input
              className={accountInput}
              name="municipality"
              maxLength={120}
              defaultValue={journey.municipality ?? ""}
            />
          </label>
          <DateField
            name="started"
            label="Primera fecha que conoces del recorrido"
            initial={journey.started}
          />
          <details>
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">
              Si ya tienes el carnet
            </summary>
            <DateField
              name="obtained"
              label="Cuándo lo conseguiste"
              initial={journey.obtained}
            />
            <p className="mt-3 text-sm">
              Puedes dejar la fecha desconocida. Después revisa por separado si
              has incluido todos los gastos y todas las prácticas.
            </p>
          </details>
          <p role="alert">{error}</p>
          <div className="flex flex-wrap gap-3">
            <button className={accountButton} disabled={busy}>
              {busy
                ? "Guardando…"
                : isNew
                  ? "Crear recorrido"
                  : "Guardar cambios"}
            </button>
            <button
              type="button"
              className="min-h-12 px-4 underline"
              disabled={busy}
              onClick={onCancel}
            >
              Cancelar
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
