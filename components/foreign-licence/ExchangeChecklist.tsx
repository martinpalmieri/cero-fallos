"use client";

import { useState } from "react";
import { useToolAttempt } from "@/components/foreign-licence/useToolAttempt";
import {
  CHECKLIST_COPY,
  CHECKLIST_ITEM_IDS,
  checklistPlainText,
  isChecklistComplete,
  type ChecklistItemId,
  type ToolLocale,
} from "@/lib/foreign-licences/tools";

type CopyState = "idle" | "copied" | "failed";

const linkButtonClass =
  "inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/**
 * Tool A: exchange document checklist. Native checkboxes in a fieldset,
 * progress as "n of 6" in a status region, copy as plain text with a
 * selectable fallback. No storage, no uploads, no network.
 */
export function ExchangeChecklist({ locale }: { locale: ToolLocale }) {
  const copy = CHECKLIST_COPY[locale];
  const [checked, setChecked] = useState<ReadonlySet<ChecklistItemId>>(() => new Set());
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const complete = isChecklistComplete(checked);
  const { noteInteraction, resetAttempt } = useToolAttempt("exchange_document_checklist", complete);
  const total = CHECKLIST_ITEM_IDS.length;
  const idPrefix = `canje-lista-${locale}`;

  function toggle(id: ChecklistItemId, value: boolean) {
    noteInteraction();
    setCopyState("idle");
    setChecked((previous) => {
      const next = new Set(previous);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function reset() {
    resetAttempt();
    setChecked(new Set());
    setCopyState("idle");
  }

  async function copyList() {
    const text = checklistPlainText(locale, checked);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("unavailable");
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <section
      id="lista-preparacion"
      aria-labelledby={`${idPrefix}-titulo`}
      className="scroll-mt-20 rounded-card border border-border bg-surface p-5 sm:p-6"
    >
      <h2 id={`${idPrefix}-titulo`} className="font-heading text-xl font-extrabold leading-snug text-foreground">
        {copy.title}
      </h2>

      <fieldset className="mt-4 border-0 p-0">
        <legend className="text-sm font-bold text-foreground">{copy.legend}</legend>
        <ul className="mt-2 flex flex-col">
          {CHECKLIST_ITEM_IDS.map((id) => (
            <li key={id}>
              <label
                htmlFor={`${idPrefix}-${id}`}
                className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-base leading-snug text-foreground"
              >
                <input
                  id={`${idPrefix}-${id}`}
                  type="checkbox"
                  checked={checked.has(id)}
                  onChange={(event) => toggle(id, event.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-foreground"
                />
                <span>{copy.items[id]}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <div role="status" className="mt-4 border-t border-border pt-4 text-sm text-foreground">
        <p className="font-bold tabular-nums">{copy.progress(checked.size, total)}</p>
        {complete ? <p className="mt-1 leading-relaxed">{copy.completed}</p> : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
        <button type="button" onClick={copyList} className={linkButtonClass}>
          {copy.copy}
        </button>
        <button type="button" onClick={reset} className={linkButtonClass}>
          {copy.reset}
        </button>
      </div>
      <p aria-live="polite" className="text-sm leading-relaxed text-muted-foreground">
        {copyState === "copied" ? copy.copied : copyState === "failed" ? copy.copyFailed : null}
      </p>
      {copyState === "failed" ? (
        <pre className="mt-2 select-all overflow-x-auto whitespace-pre-wrap break-words rounded-control border border-border bg-background p-3 font-sans text-sm text-foreground">
          {checklistPlainText(locale, checked)}
        </pre>
      ) : null}

      <div className="mt-5 border-t border-border pt-4">
        <p className="text-sm font-bold text-foreground">{copy.remindersTitle}</p>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5 text-sm leading-relaxed text-foreground marker:text-muted-foreground">
          {copy.reminders.map((reminder) => (
            <li key={reminder}>{reminder}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
