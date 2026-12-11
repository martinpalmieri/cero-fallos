"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { buttonClass } from "@/lib/ui/buttonClasses";
import type { EvidenceDate } from "@/lib/mi-carnet/schema";
import { Icon } from "./icons";
import { addDays, fmtDate } from "@/lib/mi-carnet/format";
import {
  isKnownMunicipality,
  isKnownProvince,
  loadMunicipalities,
  provinceNames,
  searchMunicipalities,
  searchPlaces,
  type Municipality,
} from "@/lib/mi-carnet/locations";

export const btn = buttonClass;
export const btnPrimaryLg = buttonClass({ variant: "primary", size: "lg" });
export const btnDanger =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-danger bg-danger px-5 text-sm font-bold text-white hover:bg-[#a90e2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-60";
export const linkBtn =
  "inline-flex min-h-11 items-center gap-1 font-semibold underline decoration-primary decoration-2 underline-offset-4 hover:decoration-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm";
export const input =
  "min-h-12 w-full rounded-control border border-border-strong bg-surface px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-[invalid=true]:border-danger";
const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/* ───────────────────────── Modal primitives ───────────────────────── */

function useModal(open: boolean, onCancel: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement;
      d.showModal();
      // Fast entry: forms can mark their first field to receive focus once the dialog is open.
      d.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (!open && d.open) {
      d.close();
      if (opener.current instanceof HTMLElement && opener.current.isConnected)
        opener.current.focus();
    }
  }, [open]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const cancel = (e: Event) => {
      e.preventDefault(); // Escape goes through our own cancel (dirty checks).
      onCancel();
    };
    d.addEventListener("cancel", cancel);
    return () => d.removeEventListener("cancel", cancel);
  }, [onCancel]);
  return ref;
}

/** Bottom sheet on phones, centred panel from 640px. */
export function Sheet({
  open,
  title,
  onClose,
  children,
  footer,
  wide = false,
  back,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  back?: () => void;
}) {
  const ref = useModal(open, onClose);
  const id = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={`sheet-in mx-0 mb-0 mt-auto flex max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-[1.5rem] bg-surface p-0 text-foreground shadow-raised backdrop:bg-[#111314]/45 open:flex sm:m-auto sm:max-h-[86vh] sm:rounded-card ${wide ? "sm:max-w-2xl" : "sm:max-w-xl"} [&:not([open])]:hidden`}
    >
      {open && (
        <>
          <header className="flex items-center gap-2 border-b border-border px-2 py-2 sm:px-3">
            {back ? (
              <button
                type="button"
                onClick={back}
                className={`grid h-11 w-11 place-items-center rounded-full hover:bg-muted ${focus}`}
                aria-label="Atrás"
              >
                <Icon name="left" />
              </button>
            ) : (
              <span className="w-2" />
            )}
            <h2 id={id} className="min-w-0 flex-1 truncate text-lg font-bold">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className={`grid h-11 w-11 place-items-center rounded-full hover:bg-muted ${focus}`}
              aria-label="Cerrar"
            >
              <Icon name="x" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
            {children}
          </div>
          {footer && (
            <footer className="border-t border-border bg-surface px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
              {footer}
            </footer>
          )}
        </>
      )}
    </dialog>
  );
}

export type ConfirmSpec = {
  title: string;
  body: ReactNode;
  confirm?: string; // omitted = information only
  cancel?: string;
  tone?: "danger" | "primary";
  secondary?: { label: string; run: () => void };
  onConfirm?: () => Promise<void> | void;
};

/** Branded replacement for window.confirm. Safe action focused first. */
export function ConfirmDialog({
  spec,
  onClose,
}: {
  spec: ConfirmSpec | null;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const ref = useModal(!!spec, () => !busy && onClose());
  const t = useId();
  const d = useId();
  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={t}
      aria-describedby={d}
      className="sheet-in m-auto w-[min(92vw,28rem)] rounded-card bg-surface p-0 text-foreground shadow-raised backdrop:bg-[#111314]/50 [&:not([open])]:hidden"
    >
      {spec && (
        <div className="p-6">
          <h2 id={t} className="text-xl font-bold leading-tight">
            {spec.title}
          </h2>
          <div
            id={d}
            className="mt-3 space-y-2 text-[15px] leading-relaxed text-foreground"
          >
            {spec.body}
          </div>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            {spec.secondary && (
              <button
                type="button"
                className={btn({ variant: "secondary" })}
                onClick={() => {
                  onClose();
                  spec.secondary!.run();
                }}
              >
                {spec.secondary.label}
              </button>
            )}
            <button
              type="button"
              autoFocus
              className={btn({
                variant: spec.confirm ? "secondary" : "primary",
              })}
              disabled={busy}
              onClick={onClose}
            >
              {spec.cancel ?? (spec.confirm ? "Cancelar" : "Entendido")}
            </button>
            {spec.confirm && (
              <button
                type="button"
                className={spec.tone === "primary" ? btn() : btnDanger}
                disabled={busy}
                aria-busy={busy}
                onClick={async () => {
                  if (busy) return; // duplicate-submit guard
                  setBusy(true);
                  try {
                    await spec.onConfirm?.();
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {busy ? "Un momento…" : spec.confirm}
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

/* ───────────────────────── Form controls ───────────────────────── */

export function Field({
  label,
  hint,
  error,
  children,
  id,
  optional,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  id?: string;
  optional?: boolean;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-semibold">
        {label}{" "}
        {optional && (
          <span className="font-normal text-muted-foreground">(opcional)</span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="text-sm text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p
          id={id ? `${id}-error` : undefined}
          className="flex items-start gap-1.5 text-sm font-semibold text-danger"
        >
          <Icon name="alert" className="mt-0.5 h-4 w-4" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Radio group drawn as chips or cards. Arrow keys move like native radios. */
export function Choice<T extends string>({
  legend,
  value,
  onChange,
  options,
  layout = "chips",
  hint,
  error,
  legendHidden,
}: {
  legend: string;
  value: T | null;
  onChange: (v: T) => void;
  options: Array<{ value: T; label: string; detail?: string; icon?: string }>;
  layout?: "chips" | "cards" | "grid" | "segmented";
  hint?: string;
  error?: string;
  legendHidden?: boolean;
}) {
  const name = useId();
  const wrap =
    layout === "cards"
      ? "grid gap-2"
      : layout === "grid"
        ? "grid grid-cols-2 gap-2 sm:grid-cols-3"
        : layout === "segmented"
          ? "grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-muted p-1"
          : "flex flex-wrap gap-2";
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className={legendHidden ? "sr-only" : "mb-2 font-semibold"}>
        {legend}
      </legend>
      <div className={wrap}>
        {options.map((o) => {
          const on = value === o.value;
          const base =
            layout === "segmented"
              ? `min-h-11 justify-center rounded-[0.7rem] px-2 text-sm font-semibold ${on ? "bg-surface shadow-card ring-1 ring-border-strong" : "text-muted-foreground"}`
              : layout === "chips"
                ? `min-h-11 rounded-full border px-4 text-[15px] ${on ? "border-foreground bg-foreground text-background font-semibold" : "border-border-strong bg-surface"}`
                : `min-h-14 rounded-control border px-4 py-3 ${on ? "border-foreground bg-surface ring-1 ring-foreground" : "border-border-strong bg-surface hover:border-foreground"}`;
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer items-center gap-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${base}`}
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={on}
                onChange={() => onChange(o.value)}
              />
              {o.icon && (
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${on ? "bg-foreground text-background" : "bg-muted"}`}
                >
                  <Icon name={o.icon} className="h-[18px] w-[18px]" />
                </span>
              )}
              <span
                className={`min-w-0 ${layout === "grid" ? "text-sm leading-tight" : ""}`}
              >
                <span
                  className={layout === "cards" ? "block font-semibold" : ""}
                >
                  {o.label}
                </span>
                {o.detail && (
                  <span className="block text-sm text-muted-foreground">
                    {o.detail}
                  </span>
                )}
              </span>
              {layout === "cards" && on && (
                <Icon name="check" className="ml-auto h-5 w-5" />
              )}
            </label>
          );
        })}
      </div>
      {hint && !error && (
        <p className="text-sm text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p className="flex items-start gap-1.5 text-sm font-semibold text-danger">
          <Icon name="alert" className="mt-0.5 h-4 w-4" />
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function Check({
  label,
  checked,
  onChange,
  detail,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  detail?: string;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-[#111314]"
      />
      <span>
        <span className="block">{label}</span>
        {detail && (
          <span className="block text-sm text-muted-foreground">{detail}</span>
        )}
      </span>
    </label>
  );
}

/** Big Monzo-like amount input with an explicit "I don't know" escape. */
export function MoneyField({
  label,
  cents,
  unknown,
  approx,
  onChange,
  error,
  allowUnknown = true,
  approxInline = true,
  autoFocus = false,
}: {
  label: string;
  approxInline?: boolean;
  autoFocus?: boolean;
  cents: number | null;
  unknown: boolean;
  approx: boolean;
  onChange: (v: {
    cents: number | null;
    unknown: boolean;
    approx: boolean;
  }) => void;
  error?: string;
  allowUnknown?: boolean;
}) {
  const id = useId();
  const [text, setText] = useState(
    cents === null
      ? ""
      : (cents / 100).toLocaleString("es-ES", {
          minimumFractionDigits: cents % 100 ? 2 : 0,
        }),
  );
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      <div
        className={`flex items-baseline gap-2 rounded-control border bg-surface px-4 py-2 ${error ? "border-danger" : "border-border-strong"} ${unknown ? "opacity-50" : ""} focus-within:outline focus-within:outline-2 focus-within:outline-offset-2`}
      >
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          data-autofocus={autoFocus || undefined}
          placeholder="0"
          disabled={unknown}
          value={unknown ? "" : text}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^\d.,]/g, "");
            setText(raw);
            const n = Number(raw.replace(/\./g, "").replace(",", "."));
            onChange({
              cents:
                raw === "" || !Number.isFinite(n) ? null : Math.round(n * 100),
              unknown,
              approx,
            });
          }}
          className="stat-number min-w-0 flex-1 bg-transparent text-[2.25rem] font-bold leading-tight tracking-tight outline-none placeholder:text-border-strong"
        />
        <span className="text-2xl font-bold text-muted-foreground">€</span>
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="flex items-start gap-1.5 text-sm font-semibold text-danger"
        >
          <Icon name="alert" className="mt-0.5 h-4 w-4" />
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-x-6">
        {approxInline && !unknown && (
          <Check
            label="Es una cantidad aproximada"
            checked={approx}
            onChange={(v) => onChange({ cents, unknown, approx: v })}
          />
        )}
        {allowUnknown && (
          <Check
            label="No sé el importe"
            checked={unknown}
            onChange={(v) =>
              onChange({
                cents: v ? null : cents,
                unknown: v,
                approx: v ? false : approx,
              })
            }
          />
        )}
      </div>
    </div>
  );
}

/** Date with the existing precisions (exact, estimated, month, unknown) as plain choices. */
export function DateInput({
  legend,
  value,
  onChange,
  today,
  allowFuture = false,
  quick = true,
  error,
  hint,
}: {
  legend: string;
  value: EvidenceDate;
  onChange: (d: EvidenceDate) => void;
  today: string;
  allowFuture?: boolean;
  quick?: boolean;
  error?: string;
  hint?: string;
}) {
  const id = useId();
  const yesterday = addDays(today, -1);
  const mode =
    value.precision === "unknown"
      ? "unknown"
      : value.precision === "month"
        ? "month"
        : quick && value.precision === "exact" && value.value === today
          ? "today"
          : quick && value.precision === "exact" && value.value === yesterday
            ? "yesterday"
            : "day";
  const options: Array<{ value: string; label: string }> = [
    ...(quick && !allowFuture
      ? [
          { value: "today", label: "Hoy" },
          { value: "yesterday", label: "Ayer" },
        ]
      : []),
    { value: "day", label: quick && !allowFuture ? "Otro día" : "Día" },
    { value: "month", label: "Solo sé el mes" },
    { value: "unknown", label: "No lo sé" },
  ];
  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div
        className="flex flex-wrap gap-2"
        role="radiogroup"
        aria-label={legend}
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={mode === o.value}
            onClick={() => {
              if (o.value === "today")
                onChange({ value: today, precision: "exact" });
              else if (o.value === "yesterday")
                onChange({ value: yesterday, precision: "exact" });
              else if (o.value === "unknown")
                onChange({ value: null, precision: "unknown" });
              else if (o.value === "month")
                onChange({
                  value: (value.value ?? today).slice(0, 7),
                  precision: "month",
                });
              else
                onChange({
                  value:
                    value.value && value.value.length === 10 ? value.value : "",
                  precision: "exact",
                });
            }}
            className={`min-h-11 rounded-full border px-4 text-[15px] ${focus} ${mode === o.value ? "border-foreground bg-foreground font-semibold text-background" : "border-border-strong bg-surface"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
      {(mode === "day" || mode === "month") && (
        <div className="space-y-1 pt-1">
          <label htmlFor={id} className="sr-only">
            {legend}
          </label>
          <input
            id={id}
            type={mode === "month" ? "month" : "date"}
            value={value.value ?? ""}
            max={
              allowFuture
                ? undefined
                : mode === "month"
                  ? today.slice(0, 7)
                  : today
            }
            aria-invalid={!!error}
            onChange={(e) =>
              onChange({
                value: e.target.value,
                precision:
                  value.precision === "estimated"
                    ? "estimated"
                    : mode === "month"
                      ? "month"
                      : "exact",
              })
            }
            className={input + " max-w-xs"}
          />
          {mode === "day" && (
            <Check
              label="Es una fecha aproximada"
              checked={value.precision === "estimated"}
              onChange={(v) =>
                onChange({
                  value: value.value,
                  precision: v ? "estimated" : "exact",
                })
              }
            />
          )}
        </div>
      )}
      {value.value && mode !== "day" && mode !== "month" && mode !== "unknown"
        ? null
        : null}
      {hint && !error && (
        <p className="text-sm text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p className="flex items-start gap-1.5 text-sm font-semibold text-danger">
          <Icon name="alert" className="mt-0.5 h-4 w-4" />
          {error}
        </p>
      )}
      {mode === "month" && value.value && (
        <p className="text-sm text-muted-foreground">
          Se guardará como {fmtDate(value, today, true)}, sin inventar el día.
        </p>
      )}
    </fieldset>
  );
}

export function NumberField({
  id,
  value,
  onChange,
  min = 1,
  max = 1000,
  suffix,
  error,
}: {
  id: string;
  value: number | null;
  onChange: (n: number | null) => void;
  min?: number;
  max?: number;
  suffix?: string;
  error?: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <input
        id={id}
        inputMode="numeric"
        value={value ?? ""}
        aria-invalid={!!error}
        onChange={(e) => {
          const raw = e.target.value.replace(/\D/g, "");
          onChange(raw === "" ? null : Math.min(max, Math.max(0, Number(raw))));
        }}
        min={min}
        className="min-h-12 w-24 rounded-control border border-border-strong bg-surface px-3 py-2 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground aria-[invalid=true]:border-danger"
      />
      {suffix && (
        <span className="whitespace-nowrap text-muted-foreground">
          {suffix}
        </span>
      )}
    </div>
  );
}

/* ───────────────────────── Location combobox ───────────────────────── */

type Opt = { key: string; value: string; label: string; detail?: string };

function Combobox({
  label,
  value,
  onChange,
  search,
  placeholder,
  legacy,
  emptyText,
  hint,
  status,
}: {
  label: string;
  value: string | null;
  onChange: (option: Opt | null) => void;
  search: (query: string) => Opt[];
  placeholder: string;
  legacy?: boolean;
  emptyText: string;
  hint?: string;
  status?: ReactNode;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const list = open ? search(query) : [];
  const commit = (o: Opt | undefined) => {
    if (!o) return;
    onChange(o);
    setQuery("");
    setOpen(false);
  };
  return (
    <div className="relative space-y-2">
      <label htmlFor={id} className="block font-semibold">
        {label}{" "}
        <span className="font-normal text-muted-foreground">(opcional)</span>
      </label>
      {value && !open ? (
        <div className="flex min-h-12 items-center gap-2 rounded-control border border-border-strong bg-surface pl-3 pr-1">
          <span className="min-w-0 flex-1 truncate">
            {value}
            {legacy && (
              <span className="ml-2 text-sm text-muted-foreground">
                (escrito a mano, lo conservamos)
              </span>
            )}
          </span>
          <button
            type="button"
            className={`min-h-10 rounded-full px-3 text-sm font-semibold underline ${focus}`}
            onClick={() => {
              setOpen(true);
              setTimeout(() => document.getElementById(id)?.focus(), 0);
            }}
          >
            Cambiar<span className="sr-only"> {label.toLowerCase()}</span>
          </button>
          <button
            type="button"
            aria-label={`Quitar ${label.toLowerCase()}`}
            className={`grid h-10 w-10 place-items-center rounded-full hover:bg-muted ${focus}`}
            onClick={() => onChange(null)}
          >
            <Icon name="x" className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="relative">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={
              open && list[active] ? `${id}-${active}` : undefined
            }
            autoComplete="off"
            maxLength={120}
            value={query}
            placeholder={placeholder}
            onFocus={(e) => {
              setOpen(true);
              const el = e.currentTarget;
              setTimeout(
                () =>
                  el.scrollIntoView({ block: "center", behavior: "smooth" }),
                50,
              );
            }}
            onBlur={() => setTimeout(() => setOpen(false), 120)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setOpen(true);
                setActive((a) => Math.min(a + 1, list.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && open) {
                e.preventDefault();
                commit(list[active]);
              } else if (e.key === "Escape" && open) {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
              }
            }}
            className={input + " pl-10"}
          />
          {open && (
            <ul
              id={`${id}-list`}
              role="listbox"
              aria-label={label}
              className="absolute z-30 mt-1 max-h-56 w-full overflow-auto rounded-control border border-border-strong bg-surface py-1 shadow-raised"
            >
              {status ? (
                <li
                  className="px-4 py-3 text-sm text-muted-foreground"
                  role="option"
                  aria-selected={false}
                  aria-disabled
                >
                  {status}
                </li>
              ) : list.length === 0 ? (
                <li
                  className="px-4 py-3 text-sm text-muted-foreground"
                  role="option"
                  aria-selected={false}
                  aria-disabled
                >
                  {query.trim() ? (
                    <>
                      No encontramos «{query}». {emptyText}
                    </>
                  ) : (
                    "Empieza a escribir"
                  )}
                </li>
              ) : (
                list.map((o, i) => (
                  <li
                    key={o.key}
                    id={`${id}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commit(o);
                    }}
                    onMouseEnter={() => setActive(i)}
                    className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-2 ${i === active ? "bg-muted" : ""}`}
                  >
                    <span>{o.label}</span>
                    {o.detail && (
                      <span className="text-right text-sm text-muted-foreground">
                        {o.detail}
                      </span>
                    )}
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      )}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Loads the INE municipality list on first use (a separate chunk). */
function useMunicipalities() {
  const [state, setState] = useState<{
    list: Municipality[] | null;
    failed: boolean;
  }>({ list: null, failed: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    loadMunicipalities().then(
      (list) => live && setState({ list, failed: false }),
      () => live && setState({ list: null, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [attempt]);
  return {
    ...state,
    retry: () => {
      setState({ list: null, failed: false });
      setAttempt((n) => n + 1);
    },
  };
}

/** Province + municipality from the INE list. Province filters municipalities;
 *  an incompatible municipality is removed explicitly with an undo, never
 *  silently. Values typed by hand before this list existed are kept. */
export function LocationPicker({
  province,
  municipality,
  onChange,
}: {
  province: string | null;
  municipality: string | null;
  onChange: (v: {
    province: string | null;
    municipality: string | null;
  }) => void;
}) {
  const { list, failed, retry } = useMunicipalities();
  const [removed, setRemoved] = useState<{
    name: string;
    province: string | null;
  } | null>(null);
  // Remember the stored values: a hand-typed legacy value stays as it is.
  const [initial] = useState({ province, municipality });
  const legacyProvince =
    !!province && province === initial.province && !isKnownProvince(province);
  const legacyMunicipality =
    !!municipality &&
    municipality === initial.municipality &&
    !!list &&
    !isKnownMunicipality(
      list,
      municipality,
      isKnownProvince(province) ? province : null,
    );
  const provinceOptions = (q: string): Opt[] =>
    searchPlaces(
      provinceNames.map((name) => ({ name })),
      q,
      52,
    ).map((p) => ({ key: p.name, value: p.name, label: p.name }));
  const municipalityOptions = (q: string): Opt[] =>
    q.trim() && list
      ? searchMunicipalities(
          list,
          q,
          isKnownProvince(province) ? province : null,
          30,
        ).map((m) => ({
          key: m.code,
          value: m.name,
          label: m.name,
          detail: province ? undefined : m.province,
        }))
      : [];
  return (
    <div className="space-y-5">
      <Combobox
        label="Provincia"
        value={province}
        placeholder="Busca tu provincia"
        legacy={legacyProvince}
        emptyText="Revisa cómo se escribe."
        search={provinceOptions}
        onChange={(o) => {
          const p = o?.value ?? null;
          const ok =
            !municipality ||
            !p ||
            !list ||
            list.some((m) => m.name === municipality && m.province === p);
          setRemoved(ok ? null : { name: municipality!, province });
          onChange({ province: p, municipality: ok ? municipality : null });
        }}
      />
      {removed && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-x-3 rounded-control bg-warning-soft px-4 py-2 text-sm"
        >
          <span>
            «{removed.name}» no está en {province}. Lo hemos quitado del
            municipio.
          </span>
          <button
            type="button"
            className={linkBtn}
            onClick={() => {
              onChange({
                province: removed.province,
                municipality: removed.name,
              });
              setRemoved(null);
            }}
          >
            Deshacer
          </button>
        </div>
      )}
      <Combobox
        label="Municipio"
        value={municipality}
        placeholder={
          province && isKnownProvince(province)
            ? `Busca en ${province}`
            : "Busca tu municipio"
        }
        legacy={legacyMunicipality}
        emptyText={
          province
            ? "Puede que esté en otra provincia."
            : "Puedes dejarlo sin indicar."
        }
        search={municipalityOptions}
        status={
          failed ? (
            <span>
              No hemos podido cargar la lista de municipios.{" "}
              <button
                type="button"
                className="font-semibold underline"
                onMouseDown={(e) => {
                  e.preventDefault();
                  retry();
                }}
              >
                Reintentar
              </button>
            </span>
          ) : !list ? (
            "Cargando municipios…"
          ) : undefined
        }
        onChange={(o) => {
          setRemoved(null);
          if (!o) return onChange({ province, municipality: null });
          const match = list?.find((m) => m.code === o.key);
          onChange({
            province: match?.province ?? province,
            municipality: o.value,
          });
        }}
        hint="Sin GPS ni mapas: solo lo que elijas. Si escribes «alcala» verás cada Alcalá con su provincia."
      />
    </div>
  );
}

/* ───────────────────────── Bits ───────────────────────── */

export function Pill({
  text,
  tone,
}: {
  text: string;
  tone: "green" | "red" | "yellow" | "grey";
}) {
  const c =
    tone === "green"
      ? "bg-success-soft text-success"
      : tone === "red"
        ? "bg-danger-soft text-danger"
        : tone === "yellow"
          ? "bg-primary-soft text-foreground"
          : "bg-muted text-muted-foreground";
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${c}`}
    >
      {text}
    </span>
  );
}

export function Notice({
  tone = "info",
  children,
  icon,
}: {
  tone?: "info" | "warn" | "error" | "ok";
  children: ReactNode;
  icon?: string;
}) {
  const c =
    tone === "error"
      ? "bg-danger-soft"
      : tone === "warn"
        ? "bg-warning-soft"
        : tone === "ok"
          ? "bg-success-soft"
          : "bg-muted";
  return (
    <div
      className={`flex gap-3 rounded-control px-4 py-3 text-[15px] leading-relaxed ${c}`}
      role={tone === "error" ? "alert" : undefined}
    >
      <Icon
        name={icon ?? (tone === "error" ? "alert" : "info")}
        className={`mt-0.5 h-5 w-5 ${tone === "error" ? "text-danger" : tone === "ok" ? "text-success" : ""}`}
      />
      <div className="min-w-0 space-y-1">{children}</div>
    </div>
  );
}
