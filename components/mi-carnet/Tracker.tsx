"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { SessionSync } from "@/components/accounts/SessionSync";
import {
  accountButton,
  accountInput,
} from "@/components/accounts/AccountShell";
import {
  emptyJourney,
  journeyRowSchema,
  validateJourney,
  type Journey,
  type JourneyRow,
  type EntryKind,
  type JourneyEntry,
} from "@/lib/mi-carnet/schema";
import { calculateJourney } from "@/lib/mi-carnet/calculations";
import { journeyTimeline } from "@/lib/mi-carnet/timeline";
import { newEntry } from "./fields";
import { EntryEditor } from "./EntryEditor";
import { JourneyEditor } from "./JourneyEditor";
import { CoverageReview } from "./CoverageReview";
import { TrackerSummary } from "./TrackerSummary";

type Editor =
  | { kind: EntryKind; entry: JourneyEntry }
  | { kind: "journey"; fresh: boolean; id: string }
  | null;
export function Tracker({
  initial,
  today,
}: {
  initial: JourneyRow[];
  today: string;
}) {
  const [rows, setRows] = useState(initial);
  const [selected, setSelected] = useState(
    initial.find((r) => r.document.status === "active")?.id ??
      initial[0]?.id ??
      "",
  );
  const [editor, setEditor] = useState<Editor>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [conflict, setConflict] = useState(false);
  const pending = useRef<{ fingerprint: string; id: string } | null>(null);
  const row = rows.find((r) => r.id === selected);
  const journey =
    editor?.kind === "journey" && editor.fresh ? emptyJourney() : row?.document;
  useEffect(() => {
    if (!dirty) return;
    const leave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const click = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest("a[href]") &&
        !window.confirm(
          "Tienes cambios sin guardar. ¿Quieres salir y descartarlos?",
        )
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", leave);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", leave);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);
  function discard() {
    return !dirty || window.confirm("¿Descartar los cambios sin guardar?");
  }
  function open(kind: EntryKind) {
    if (busy || !row || !discard()) return;
    setDirty(false);
    setMessage("");
    setEditor({ kind, entry: newEntry(kind) });
  }
  async function save(document: Journey): Promise<boolean> {
    const checked = validateJourney(document, today);
    if (!checked.success) {
      setMessage(checked.error.issues[0]?.message ?? "Revisa los datos.");
      return false;
    }
    const id = editor?.kind === "journey" && editor.fresh ? editor.id : row?.id;
    if (!id) return false;
    const revision =
      editor?.kind === "journey" && editor.fresh ? 0 : (row?.revision ?? 0);
    const fingerprint = JSON.stringify({ id, revision, document });
    if (pending.current?.fingerprint !== fingerprint)
      pending.current = { fingerprint, id: crypto.randomUUID() };
    setBusy(true);
    setMessage("");
    setConflict(false);
    try {
      const response = await fetch("/api/account/tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          id,
          expected_revision: revision,
          mutation_id: pending.current.id,
          document,
        }),
      });
      if (response.status === 401) {
        setDirty(false);
        window.location.replace("/acceder");
        return false;
      }
      if (response.status === 409) {
        setConflict(true);
        setMessage(
          "Este recorrido cambió en otro dispositivo o ya tienes uno activo. Tus cambios no se han sobrescrito. Recarga para revisar la versión guardada.",
        );
        return false;
      }
      if (!response.ok) throw new Error("save");
      const body: unknown = await response.json();
      const saved = journeyRowSchema.parse(
        body && typeof body === "object" && "journey" in body
          ? body.journey
          : null,
      );
      setRows((current) => [
        saved,
        ...current.filter((r) => r.id !== saved.id),
      ]);
      setSelected(saved.id);
      setEditor(null);
      setDirty(false);
      pending.current = null;
      setMessage(
        "Guardado en tu cuenta. Si has cambiado gastos o prácticas, vuelve a revisar su cobertura.",
      );
      return true;
    } catch {
      setMessage(
        "No se ha podido guardar. Comprueba tu conexión y pulsa Guardar de nuevo: el reintento no duplicará tus registros. No guardamos una copia en este dispositivo.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function remove(kind: EntryKind, entry: JourneyEntry) {
    if (
      busy ||
      !journey ||
      !discard() ||
      !window.confirm(
        "¿Eliminar este registro? Se recalcularán tus totales. No se puede deshacer.",
      )
    )
      return;
    const next = {
      ...journey,
      [kind]: journey[kind].filter((e) => e.id !== entry.id),
    };
    const parsed = validateJourney(next, today);
    if (!parsed.success) {
      setMessage(
        "Este registro tiene vínculos con otros datos. Edita o elimina primero esos vínculos para conservar un historial coherente.",
      );
      return;
    }
    await save(parsed.data);
  }
  const timeline = row ? journeyTimeline(row.document) : [];
  const totals = row ? calculateJourney(row.document, today) : null;
  const nextKind: EntryKind = row?.document.exams.some(
    (e) => e.kind === "practical" && e.result === "pass",
  )
    ? "milestones"
    : totals?.stage === "En prácticas"
      ? "exams"
      : totals?.stage === "Teórico aprobado"
        ? "waits"
        : "milestones";
  return (
    <div className="space-y-6">
      <SessionSync hasUnsavedChanges={dirty} />
      <p className="text-sm text-muted-foreground">
        Solo tú puedes ver este recorrido. No se comparte con la comunidad.
        Necesitas conexión para guardar.
      </p>
      {rows.length > 0 && (
        <label className="block space-y-2">
          <span className="font-semibold">Tus recorridos</span>
          <select
            className={accountInput}
            value={selected}
            disabled={busy}
            onChange={(event) => {
              if (!discard()) return;
              setSelected(event.target.value);
              setEditor(null);
              setDirty(false);
              setMessage("");
            }}
          >
            {rows.map((r, index) => (
              <option key={r.id} value={r.id}>
                {r.document.status === "active"
                  ? "En proceso"
                  : r.document.status === "completed"
                    ? "Conseguido"
                    : "Archivado"}{" "}
                · {r.document.municipality ?? "Lugar sin indicar"} · recorrido{" "}
                {index + 1}
              </option>
            ))}
          </select>
        </label>
      )}
      <p role="status" aria-live="polite">
        {message}
      </p>
      {conflict && (
        <button
          type="button"
          className={accountButton}
          onClick={() => {
            if (discard()) {
              setDirty(false);
              window.location.reload();
            }
          }}
        >
          Recargar versión guardada
        </button>
      )}
      {editor?.kind === "journey" && journey ? (
        <JourneyEditor
          key={editor.id}
          journey={journey}
          isNew={editor.fresh}
          busy={busy}
          onDirty={() => setDirty(true)}
          onSave={save}
          onCancel={() => {
            if (discard()) {
              setEditor(null);
              setDirty(false);
            }
          }}
        />
      ) : editor && editor.kind !== "journey" && journey ? (
        <EntryEditor
          key={editor.entry.id}
          kind={editor.kind}
          entry={editor.entry}
          journey={journey}
          busy={busy}
          onDirty={() => setDirty(true)}
          onSave={save}
          onCancel={() => {
            if (discard()) {
              setEditor(null);
              setDirty(false);
            }
          }}
        />
      ) : row ? (
        <>
          <TrackerSummary journey={row.document} today={today} />
          <div className="flex flex-wrap gap-3">
            <button className={accountButton} onClick={() => open("payments")}>
              Añadir gasto
            </button>
            <button className={accountButton} onClick={() => open("lessons")}>
              Añadir práctica
            </button>
            <button className={accountButton} onClick={() => open("exams")}>
              Registrar examen
            </button>
          </div>
          <div className="rounded-card border border-border p-4">
            <h3 className="font-bold">Tu siguiente paso</h3>
            <p className="mt-2 text-sm">
              {row.document.status === "completed"
                ? "Revisa las fechas y confirma por separado si todos los gastos y clases están incluidos."
                : "Añade solo lo que sepas. Las fechas y cantidades desconocidas pueden quedar vacías."}
            </p>
            <button
              className="min-h-11 py-2 font-semibold underline"
              onClick={() => open(nextKind)}
            >
              {nextKind === "exams"
                ? "Anotar convocatoria o resultado"
                : nextKind === "waits"
                  ? "Registrar solicitud de prácticas"
                  : "Añadir un hito conocido"}
            </button>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {(["periods", "waits", "milestones", "summaries"] as const).map(
              (kind) => (
                <button
                  key={kind}
                  className="min-h-11 py-2 underline"
                  onClick={() => open(kind)}
                >
                  {
                    {
                      periods: "Añadir periodo / cambio de autoescuela",
                      waits: "Registrar una espera",
                      milestones: "Añadir hito",
                      summaries: "Añadir resumen histórico",
                    }[kind]
                  }
                </button>
              ),
            )}
            <button
              className="min-h-11 py-2 underline"
              disabled={busy}
              onClick={() => {
                if (discard()) {
                  setEditor({ kind: "journey", fresh: false, id: row.id });
                  setDirty(false);
                }
              }}
            >
              Editar, completar o archivar recorrido
            </button>
          </div>
          <CoverageReview
            key={`${row.id}:${row.revision}`}
            journey={row.document}
            busy={busy}
            onSave={save}
            onDirty={() => setDirty(true)}
          />
          <section>
            <h2 className="mb-4 text-xl font-bold">Tu historial</h2>
            {timeline.length === 0 ? (
              <p>
                Tu recorrido está creado. Añade un gasto, una práctica o el
                último hito que recuerdes. Si solo conoces los totales, usa un
                resumen histórico.
              </p>
            ) : (
              <ol className="space-y-3">
                {timeline.map((item) => (
                  <li
                    key={item.entry.id}
                    className="rounded-control border border-border p-4"
                  >
                    <p className="font-semibold">{item.label}</p>
                    <p className="text-sm text-muted-foreground">{item.date}</p>
                    <div className="mt-2 flex flex-wrap gap-4">
                      <button
                        disabled={busy}
                        className="min-h-11 underline"
                        onClick={() => {
                          if (discard()) {
                            setEditor({ kind: item.kind, entry: item.entry });
                            setDirty(false);
                          }
                        }}
                      >
                        Editar<span className="sr-only"> {item.label}</span>
                      </button>
                      <button
                        disabled={busy}
                        className="min-h-11 underline"
                        onClick={() => remove(item.kind, item.entry)}
                      >
                        Eliminar<span className="sr-only"> {item.label}</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      ) : (
        <div className="rounded-card border border-border bg-surface p-6">
          <h2 className="text-xl font-bold">Tu primer recorrido</h2>
          <p className="mt-3">
            ¿Estás empezando, ya haces prácticas o tienes el carnet? Puedes
            registrar lo que conozcas sin reconstruir todas las fechas.
          </p>
        </div>
      )}
      {!editor && (
        <button
          className="min-h-12 underline"
          disabled={busy}
          onClick={() => {
            if (discard()) {
              setEditor({
                kind: "journey",
                fresh: true,
                id: crypto.randomUUID(),
              });
              setDirty(false);
            }
          }}
        >
          {rows.length ? "Crear otro recorrido" : "Empezar mi recorrido"}
        </button>
      )}
      <div className="flex flex-wrap gap-5 border-t border-border pt-5">
        <Link className="min-h-11 py-2 underline" href="/cuenta">
          Mi cuenta y privacidad
        </Link>
        <a
          className="min-h-11 py-2 underline"
          href="/api/account/export"
          download
        >
          Descargar todos mis datos
        </a>
      </div>
    </div>
  );
}
