"use client";
// Mi carnet: the signed-in tracker. Reads come from the server page; every
// change is one atomic POST /api/account/tracker of the whole journey, with
// expected_revision for conflicts and a stable mutation_id so a retry after a
// lost response never duplicates anything. Nothing is stored on the device.
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionSync } from "@/components/accounts/SessionSync";
import {
  journeyRowSchema,
  validateJourney,
  type EntryKind,
  type Journey,
  type JourneyEntry,
  type JourneyRow,
} from "@/lib/mi-carnet/schema";
import { calculateJourney } from "@/lib/mi-carnet/calculations";
import { mergeServerRows } from "@/lib/mi-carnet/sync";
import { newEntry } from "./fields";
import { Icon } from "./icons";
import {
  ConfirmDialog,
  Sheet,
  btn,
  btnPrimaryLg,
  linkBtn,
  type ConfirmSpec,
} from "./ui";
import {
  fmtDate,
  milestoneLabels,
  money,
  plural,
  cap,
  type Category,
} from "@/lib/mi-carnet/format";
import {
  dependents,
  headline,
  type Item,
  type Next,
} from "@/lib/mi-carnet/overview";
import {
  CompleteForm,
  CoverageForm,
  JourneyForm,
  formFor,
  type Built,
} from "./forms";
import {
  Gastos,
  Historial,
  Practicas,
  Resumen,
  type Filter,
  type Tab,
} from "./screens";
import { Onboarding } from "./onboarding";
import { Detail, MenuLink, MenuRow } from "./parts";

type FormState =
  | {
      type: "entry";
      kind: EntryKind;
      entry: JourneyEntry;
      isNew: boolean;
      preset?: string;
    }
  | { type: "journey" | "complete" | "coverage" };
type Toast = { id: number; text: string };

/** Schema messages are already Spanish; these read more naturally in forms. */
function friendly(message: string): string {
  if (message.includes("orden de las fechas"))
    return "Hay una fecha que no encaja con las demás (por ejemplo, algo anterior a empezar en esa autoescuela). Revísala.";
  if (message.includes("futuro"))
    return "Esa fecha todavía no ha llegado. Si es una cita, anótala como «Tengo fecha».";
  if (message.includes("gasto vinculado"))
    return "El pago elegido es de otra autoescuela o no es un pago.";
  if (message.includes("resumen"))
    return "Ya hay un total o detalles que se solaparían. Elige si quieres sustituirlos.";
  if (message.includes("periodo de autoescuela"))
    return "Esa autoescuela no es de este recorrido.";
  return message;
}

const tabs: Array<{ id: Tab; label: string; icon: string }> = [
  { id: "resumen", label: "Resumen", icon: "home" },
  { id: "gastos", label: "Gastos", icon: "wallet" },
  { id: "practicas", label: "Prácticas", icon: "car" },
  { id: "historial", label: "Historial", icon: "history" },
];

const isTab = (v: string | null): v is Tab =>
  !!v && tabs.some((t) => t.id === v);
/** Sections live in ?vista= so Back, reload and shared links keep the section.
 *  Native history calls are supported by the App Router and update useSearchParams. */
const isGuard = () =>
  (window.history.state as { miCarnetGuard?: boolean } | null)
    ?.miCarnetGuard === true;

function writeVista(t: Tab) {
  const url = new URL(window.location.href);
  if (t === "resumen") url.searchParams.delete("vista");
  else url.searchParams.set("vista", t);
  window.history.pushState(null, "", url);
}

export function Tracker({
  initial,
  today,
}: {
  initial: JourneyRow[];
  today: string;
}) {
  const TODAY = today;
  const [rows, setRows] = useState<JourneyRow[]>(initial);
  const [selected, setSelected] = useState<string>(
    () =>
      initial.find((r) => r.document.status === "active")?.id ??
      initial[0]?.id ??
      "",
  );
  const router = useRouter();
  const params = useSearchParams();
  const vista = params.get("vista");
  const tab: Tab = isTab(vista) ? vista : "resumen";
  const [category, setCategory] = useState<Category | undefined>();
  const [filter, setFilter] = useState<Filter>("all");
  const [onboarding, setOnboarding] = useState(rows.length === 0);
  const [form, setForm] = useState<FormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [detail, setDetail] = useState<Item | null>(null);
  const [addMenu, setAddMenu] = useState(false);
  const [journeys, setJourneys] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmSpec | null>(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [unsaved, setUnsaved] = useState(false);
  // SessionSync revalidates with router.refresh(), which passes a fresh
  // snapshot as `initial`. Take it in once nothing is open, typed or saving.
  const [snapshot, setSnapshot] = useState(initial);
  if (snapshot !== initial && !unsaved && !form && !saving) {
    setSnapshot(initial);
    setRows((current) => mergeServerRows(current, initial));
  }
  const pending = useRef<{ fingerprint: string; id: string } | null>(null);
  // Stable id for a journey being created, so a retried creation is idempotent.
  const newJourneyId = useRef<string | null>(null);
  const dirty = useRef(false);
  const builder = useRef<() => Built>(() => ({ ok: false }));
  const markDirty = useCallback(() => {
    dirty.current = true;
    setUnsaved(true);
  }, []);
  const clearDirty = useCallback(() => {
    dirty.current = false;
    setUnsaved(false);
  }, []);
  useEffect(() => {
    if (!unsaved) return;
    const leave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [unsaved]);
  // beforeunload does not fire for in-app Back, so while there are unsaved
  // changes one extra same-URL history entry holds the page. Back pops it and
  // gets the same question as the close button instead of losing the input.
  const askLeave = useRef<() => void>(() => {});
  const leaving = useRef(false);
  useEffect(() => {
    if (unsaved) {
      if (!isGuard())
        window.history.pushState(
          { miCarnetGuard: true },
          "",
          window.location.href,
        );
      const onPop = () => {
        if (isGuard()) return;
        window.history.pushState(
          { miCarnetGuard: true },
          "",
          window.location.href,
        );
        askLeave.current();
      };
      window.addEventListener("popstate", onPop);
      return () => window.removeEventListener("popstate", onPop);
    }
    if (isGuard() && !leaving.current) window.history.back();
  }, [unsaved]);
  const row = rows.find((r) => r.id === selected) ?? rows[0];
  const j = row?.document;
  const active = rows.filter((r) => r.document.status === "active");

  const toastSeq = useRef(0);
  const toast = (text: string) => {
    const id = ++toastSeq.current;
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  };

  /** Saves the whole journey. isNewRow creates a journey with a new id. */
  async function save(
    next: Journey,
    saved: string,
    isNewRow = false,
  ): Promise<boolean> {
    const checked = validateJourney(next, TODAY);
    if (!checked.success) {
      setFormError(
        friendly(checked.error.issues[0]?.message ?? "Revisa los datos."),
      );
      return false;
    }
    if (saving) return false;
    const document = checked.data;
    const id = isNewRow
      ? (newJourneyId.current ??= crypto.randomUUID())
      : row?.id;
    if (!id) return false;
    const revision = isNewRow ? 0 : (row?.revision ?? 0);
    // Same change, same mutation id: a retry after a lost response is applied once.
    const fingerprint = JSON.stringify({ id, revision, document });
    if (pending.current?.fingerprint !== fingerprint)
      pending.current = { fingerprint, id: crypto.randomUUID() };
    setSaving(true);
    setFormError(null);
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
        setConfirm({
          title: "Tu sesión ha caducado",
          body: (
            <p>
              Por seguridad, vuelve a entrar. Lo que aún no se ha guardado se
              perderá al salir.
            </p>
          ),
          cancel: "Quedarme aquí",
          confirm: "Volver a entrar",
          tone: "primary",
          onConfirm: () => {
            clearDirty();
            window.location.replace("/acceder");
          },
        });
        return false;
      }
      if (response.status === 409) {
        setConfirm({
          title: isNewRow
            ? "Ya tienes un recorrido en curso"
            : "Este recorrido ha cambiado en otro dispositivo",
          body: (
            <p>
              {isNewRow
                ? "Solo puede haber un recorrido en curso. Carga la versión guardada para verlo."
                : "No hemos sobrescrito nada. Para no perder información, carga la versión guardada y vuelve a hacer tu cambio."}
            </p>
          ),
          cancel: "Seguir aquí",
          confirm: "Cargar versión guardada",
          tone: "primary",
          onConfirm: () => {
            clearDirty();
            window.location.reload();
          },
        });
        return false;
      }
      if (response.status === 429) {
        setFormError(
          "Has intentado guardar varias veces seguidas. Espera un momento y pulsa «Guardar» de nuevo.",
        );
        return false;
      }
      if (!response.ok) throw new Error("save");
      const body: unknown = await response.json();
      const savedRow = journeyRowSchema.parse(
        body && typeof body === "object" && "journey" in body
          ? body.journey
          : null,
      );
      setRows((current) => [
        savedRow,
        ...current.filter((r) => r.id !== savedRow.id),
      ]);
      setSelected(savedRow.id);
      pending.current = null;
      if (isNewRow) newJourneyId.current = null;
      toast(saved);
      return true;
    } catch {
      setFormError(
        "No hemos podido confirmar el guardado. Lo que has escrito sigue en este formulario. Comprueba tu conexión y pulsa «Reintentar». Si cierras el formulario, perderás lo que quede sin guardar.",
      );
      return false;
    } finally {
      setSaving(false);
    }
  }

  const closeForm = useCallback(() => {
    if (!dirty.current) {
      setForm(null);
      setFormError(null);
      return;
    }
    setConfirm({
      title: "¿Descartar los cambios?",
      body: (
        <p>
          Lo que has escrito en este formulario no se ha guardado y se perderá.
        </p>
      ),
      cancel: "Seguir editando",
      confirm: "Descartar cambios",
      onConfirm: () => {
        setConfirm(null);
        clearDirty();
        setForm(null);
        setFormError(null);
      },
    });
  }, [clearDirty]);

  function leaveOnboarding(isDirty: boolean) {
    const leave = () => {
      setFormError(null);
      clearDirty();
      if (rows.length) setOnboarding(false);
      else if (isGuard()) {
        // Leave in place of the guard entry, so Back returns here once.
        leaving.current = true;
        router.replace("/cuenta");
      } else router.push("/cuenta");
    };
    if (!isDirty) return leave();
    setConfirm({
      title: "¿Salir sin crear el recorrido?",
      body: (
        <p>
          Se perderán las respuestas de estos pasos. No hemos guardado nada
          todavía.
        </p>
      ),
      cancel: "Seguir",
      confirm: "Salir y descartar",
      onConfirm: () => {
        setConfirm(null);
        leave();
      },
    });
  }
  useEffect(() => {
    askLeave.current = onboarding ? () => leaveOnboarding(true) : closeForm;
  });

  function open(
    kind: EntryKind,
    opts: { entry?: JourneyEntry; preset?: string } = {},
  ) {
    if (!j) return;
    clearDirty();
    setFormError(null);
    setAddMenu(false);
    setDetail(null);
    const entry = opts.entry ?? newEntry(kind);
    setForm({
      type: "entry",
      kind,
      entry,
      isNew: !opts.entry,
      preset: opts.preset,
    });
  }

  async function submit() {
    if (!j || saving) return;
    const built = builder.current();
    if (!built.ok) {
      setFormError(null);
      return;
    }
    if (built.replace) {
      const r = built.replace;
      const what = r.dimension === "cost" ? "gastos" : "clases";
      setConfirm({
        title: `¿Sustituir tus ${what} por este total?`,
        body: (
          <>
            <p>
              Tienes {plural(r.count, "cosa anotada", "cosas anotadas")} que se
              contarían dos veces. Si sigues, se borran y queda solo el total.
            </p>
            <p className="text-muted-foreground">
              Las clases y los exámenes que salían de esos pagos se quedan, pero
              ya no salen de ningún pago. No se puede deshacer.
            </p>
          </>
        ),
        confirm: `Sustituir ${what}`,
        onConfirm: async () => {
          const s = built.journey.summaries[built.journey.summaries.length - 1];
          const sum =
            form?.type === "entry"
              ? built.journey.summaries.find(
                  (x) => x.id === (form.entry as JourneyEntry).id,
                )!
              : s;
          const scope = sum.school_period_id;
          const match = (e: { school_period_id: string | null }) =>
            scope === null || e.school_period_id === scope;
          const others = built.journey.summaries.filter(
            (x) =>
              x.id === sum.id ||
              !(
                x.dimension === sum.dimension &&
                (scope === null ||
                  x.school_period_id === null ||
                  x.school_period_id === scope)
              ),
          );
          let next: Journey;
          if (sum.dimension === "cost") {
            const removed = new Set(
              built.journey.payments
                .filter((p) => p.kind === "paid" && match(p))
                .map((p) => p.id),
            );
            next = {
              ...built.journey,
              summaries: others,
              payments: built.journey.payments.filter(
                (p) => !removed.has(p.id),
              ),
              lessons: built.journey.lessons.map((l) => ({
                ...l,
                payment_id:
                  l.payment_id && removed.has(l.payment_id)
                    ? null
                    : l.payment_id,
              })),
              exams: built.journey.exams.map((e) => ({
                ...e,
                payment_id:
                  e.payment_id && removed.has(e.payment_id)
                    ? null
                    : e.payment_id,
              })),
            };
          } else
            next = {
              ...built.journey,
              summaries: others,
              lessons: built.journey.lessons.filter((l) => !match(l)),
            };
          if (await save(next, "Total guardado")) {
            setConfirm(null);
            clearDirty();
            setForm(null);
          } else setConfirm(null);
        },
      });
      return;
    }
    if (await save(built.journey, built.saved)) {
      clearDirty();
      setForm(null);
    }
  }

  function reopen() {
    if (!j || active.length) return;
    setConfirm({
      title: "¿Volver a ponerlo en curso?",
      body: (
        <p>
          Volverá a ser tu recorrido actual, con todo lo que anotaste.
          {j.status === "completed"
            ? " Se quita la fecha en la que conseguiste el carnet."
            : ""}
        </p>
      ),
      confirm: "Ponerlo en curso",
      tone: "primary",
      onConfirm: async () => {
        if (
          await save(
            {
              ...j,
              status: "active",
              obtained: { value: null, precision: "unknown" },
            },
            "Recorrido en curso otra vez",
          )
        )
          setConfirm(null);
        else setConfirm(null);
      },
    });
  }

  function askDelete(item: Item) {
    if (!j) return;
    const deps = dependents(j, item.kind, item.entry.id);
    const noun =
      item.kind === "payments"
        ? "gasto"
        : item.kind === "lessons"
          ? "clase"
          : item.kind === "exams"
            ? "examen"
            : item.kind === "waits"
              ? "espera"
              : item.kind === "periods"
                ? "autoescuela"
                : item.kind === "summaries"
                  ? "total"
                  : "paso";
    const art = ["clase", "espera", "autoescuela"].includes(noun)
      ? "esta"
      : "este";
    if (deps.length) {
      setConfirm({
        title: `Aún no se puede eliminar ${art} ${noun}`,
        body: (
          <>
            <p>
              Este registro está relacionado con {deps.join(" y ")}.
            </p>
            <p>
              Abre los registros relacionados y cambia su asociación o
              elimínalos antes de continuar.
            </p>
          </>
        ),
        secondary:
          item.kind === "payments"
            ? {
                label: "Ver clases",
                run: () => {
                  setDetail(null);
                  nav("practicas");
                },
              }
            : undefined,
      });
      return;
    }
    const next: Journey = {
      ...j,
      [item.kind]: (j[item.kind] as JourneyEntry[]).filter(
        (e) => e.id !== item.entry.id,
      ),
    };
    const before = calculateJourney(j, TODAY);
    const after = calculateJourney(next, TODAY);
    setConfirm({
      title: `¿Eliminar ${art} ${noun}?`,
      body: (
        <>
          <p className="rounded-control bg-muted px-3 py-2">
            <strong>{item.title}</strong>
            <br />
            <span className="text-muted-foreground">
              {item.sub}
              {item.amount ? ` · ${item.amount.text}` : ""}
            </span>
          </p>
          {item.kind === "payments" &&
            before.spendCents !== after.spendCents && (
              <p>
                Lo que llevas gastado pasará de{" "}
                {before.spendCents === null ? "—" : money(before.spendCents)} a{" "}
                {after.spendCents === null
                  ? "nada anotado"
                  : money(after.spendCents)}
                .
              </p>
            )}
          {item.kind === "lessons" && (
            <p>
              Tus clases pasarán de {before.lessonCount ?? 0} a{" "}
              {after.lessonCount ?? 0}.
            </p>
          )}
          <p>No se puede deshacer.</p>
        </>
      ),
      confirm: `Eliminar ${noun}`,
      onConfirm: async () => {
        if (
          await save(
            next,
            `${cap(noun)} eliminad${["clase", "espera", "autoescuela"].includes(noun) ? "a" : "o"}`,
          )
        ) {
          setConfirm(null);
          setDetail(null);
        } else setConfirm(null);
      },
    });
  }

  function act(n: Next) {
    const t = n.target;
    if ("review" in t) {
      clearDirty();
      setForm({ type: "coverage" });
      return;
    }
    if ("journey" in t) {
      setForm({ type: "journey" });
      return;
    }
    if ("complete" in t) {
      setForm({ type: "complete" });
      return;
    }
    const entry = t.entryId
      ? (j![t.kind] as JourneyEntry[]).find((e) => e.id === t.entryId)
      : undefined;
    open(t.kind, {
      entry,
      preset: t.entryId && t.kind === "exams" ? "outcome" : t.preset,
    });
  }

  const nav = (t: Tab, extra?: { category?: Category; filter?: Filter }) => {
    if (t !== tab) writeVista(t);
    setCategory(extra?.category);
    if (extra?.filter) setFilter(extra.filter);
    window.scrollTo({ top: 0 });
  };

  /* ───────────── render ───────────── */

  return (
    <div className="pb-10" data-mi-carnet>
      <SessionSync hasUnsavedChanges={unsaved} />
      {onboarding || !j ? (
        <Onboarding
          today={TODAY}
          firstRun={rows.length === 0}
          saving={saving}
          error={formError}
          onCancel={leaveOnboarding}
          onDirty={markDirty}
          onCreate={async (doc) => {
            if (await save(doc, "Recorrido creado", true)) {
              clearDirty();
              setOnboarding(false);
              nav("resumen");
            }
          }}
        />
      ) : (
        <>
          {/* App header */}
          <header className="sticky top-16 z-40 border-b border-border bg-background/95 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:h-16">
              <h1 className="whitespace-nowrap text-xl font-bold tracking-tight sm:text-2xl">
                Mi carnet
              </h1>
              <button
                type="button"
                onClick={() => setJourneys(true)}
                className="inline-flex min-h-10 min-w-0 items-center gap-1 rounded-full border border-border-strong bg-surface px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2"
                aria-label="Cambiar o gestionar recorrido"
              >
                <span className="truncate">
                  <span className="hidden sm:inline">Permiso B · </span>
                  {j.status === "active"
                    ? "En curso"
                    : j.status === "completed"
                      ? "Conseguido"
                      : "Archivado"}
                </span>
                <Icon name="down" className="h-4 w-4" />
              </button>
              <nav
                aria-label="Secciones de Mi carnet"
                className="ml-auto hidden items-center gap-1 md:flex"
              >
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-current={tab === t.id ? "page" : undefined}
                    onClick={() => nav(t.id)}
                    className={`min-h-11 rounded-full px-4 text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 ${tab === t.id ? "bg-foreground text-background" : "hover:bg-muted"}`}
                  >
                    {t.label}
                  </button>
                ))}
              </nav>
              <span className="ml-auto hidden sm:block md:ml-2">
                <button
                  type="button"
                  onClick={() => setAddMenu(true)}
                  className={btn()}
                >
                  <Icon name="plus" className="h-4 w-4" /> Añadir
                </button>
              </span>
            </div>
          </header>

          <main className="mx-auto max-w-6xl px-4 pt-4 sm:pt-6">
            <h2 className="sr-only">{tabs.find((t) => t.id === tab)!.label}</h2>
            {j.status !== "active" && (
              <div className="mb-5 flex items-start gap-3 rounded-card bg-muted px-4 py-3">
                <Icon
                  name={j.status === "abandoned" ? "archive" : "flag"}
                  className="mt-0.5 h-5 w-5 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p>
                    <span className="font-semibold">
                      {j.status === "abandoned"
                        ? "Este recorrido está archivado."
                        : "Este recorrido ya está terminado."}
                    </span>{" "}
                    <span className="text-muted-foreground">
                      Puedes corregir lo que anotaste: añadir, editar o borrar.
                    </span>
                  </p>
                  {active.find((r) => r.id !== selected) ? (
                    <button
                      type="button"
                      className={`${linkBtn} min-h-10`}
                      onClick={() => {
                        setSelected(active[0].id);
                        nav("resumen");
                      }}
                    >
                      Ir al recorrido actual
                    </button>
                  ) : (
                    !active.length && (
                      <button
                        type="button"
                        className={`${linkBtn} min-h-10`}
                        onClick={reopen}
                      >
                        Volver a ponerlo en curso
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
            {tab === "resumen" && (
              <Resumen
                j={j}
                today={TODAY}
                open={open}
                nav={nav}
                openItem={setDetail}
                act={act}
              />
            )}
            {tab === "gastos" && (
              <Gastos
                j={j}
                today={TODAY}
                openItem={setDetail}
                category={category}
                nav={nav}
                review={() => {
                  clearDirty();
                  setForm({ type: "coverage" });
                }}
                open={open}
              />
            )}
            {tab === "practicas" && (
              <Practicas j={j} today={TODAY} openItem={setDetail} open={open} />
            )}
            {tab === "historial" && (
              <Historial
                j={j}
                today={TODAY}
                openItem={setDetail}
                filter={filter}
                setFilter={setFilter}
              />
            )}
            <p className="mt-8 flex items-center gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
              <Icon name="lock" className="h-4 w-4" /> Solo tú ves tu recorrido.
              Necesitas conexión para guardar.
            </p>
          </main>

          {/* Mobile bottom navigation with central Añadir */}
          <nav
            data-mi-carnet-nav
            aria-label="Secciones de Mi carnet"
            className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
          >
            <div className="mx-auto grid max-w-lg grid-cols-5">
              {[tabs[0], tabs[1], null, tabs[2], tabs[3]].map((t) =>
                t ? (
                  <button
                    key={t.id}
                    type="button"
                    aria-current={tab === t.id ? "page" : undefined}
                    onClick={() => nav(t.id)}
                    className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-[12px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px]"
                  >
                    <span
                      className={`grid h-8 w-12 place-items-center rounded-full ${tab === t.id ? "bg-muted" : ""}`}
                    >
                      <Icon name={t.icon} className="h-[22px] w-[22px]" />
                    </span>
                    <span
                      className={tab === t.id ? "" : "text-muted-foreground"}
                    >
                      {t.label}
                    </span>
                  </button>
                ) : (
                  <div key="add" className="grid place-items-center">
                    <button
                      type="button"
                      onClick={() => setAddMenu(true)}
                      aria-label="Añadir"
                      className="grid h-14 w-14 -translate-y-3 place-items-center rounded-full border border-primary-hover bg-primary shadow-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:border-border disabled:bg-muted disabled:shadow-none"
                    >
                      <Icon name="plus" className="h-7 w-7" />
                    </button>
                  </div>
                ),
              )}
            </div>
          </nav>
        </>
      )}

      {/* Add menu */}
      <Sheet
        open={addMenu}
        title="¿Qué quieres anotar?"
        onClose={() => setAddMenu(false)}
      >
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["payments", "wallet", "Gasto"],
              ["lessons", "car", "Clase práctica"],
              ["exams", "exam", "Examen"],
            ] as const
          ).map(([k, ic, l]) => (
            <button
              key={k}
              type="button"
              onClick={() => open(k)}
              className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-card border border-border-strong bg-surface p-3 text-center font-semibold leading-tight hover:border-foreground focus-visible:outline focus-visible:outline-2"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full bg-muted">
                <Icon name={ic} />
              </span>
              {l}
            </button>
          ))}
        </div>
        <h3 className="mb-1 mt-6 text-sm font-bold text-muted-foreground">
          Otras cosas
        </h3>
        <ul className="divide-y divide-border">
          {(
            [
              [
                "waits",
                "clock",
                "Una espera",
                "Primera clase o fecha de examen",
              ],
              [
                "periods",
                "school",
                j && j.periods.some((p) => !p.end.value)
                  ? "Cambio de autoescuela"
                  : "Autoescuela",
                "Dónde y desde cuándo",
              ],
              [
                "milestones",
                "flag",
                "Un momento importante",
                "Matrícula, aprobado, carnet…",
              ],
              [
                "summaries",
                "sum",
                "Totales aproximados",
                "Si no tienes el detalle",
              ],
            ] as const
          ).map(([k, ic, l, d]) => (
            <li key={k}>
              <button
                type="button"
                onClick={() => open(k)}
                className="flex min-h-14 w-full items-center gap-3 py-2 text-left focus-visible:outline focus-visible:outline-2"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-muted">
                  <Icon name={ic} />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{l}</span>
                  <span className="block text-sm text-muted-foreground">
                    {d}
                  </span>
                </span>
                <Icon name="right" className="h-4 w-4 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      </Sheet>

      {/* Journeys & account */}
      <Sheet
        open={journeys}
        title="Tus recorridos"
        onClose={() => setJourneys(false)}
      >
        <ul className="space-y-2">
          {rows.map((r) => {
            const hh = headline(r.document, TODAY);
            return (
              <li key={r.id}>
                <button
                  type="button"
                  aria-current={r.id === selected}
                  onClick={() => {
                    setSelected(r.id);
                    setJourneys(false);
                    nav("resumen");
                  }}
                  className={`flex w-full items-center gap-3 rounded-card border p-4 text-left focus-visible:outline focus-visible:outline-2 ${r.id === selected ? "border-foreground bg-surface ring-1 ring-foreground" : "border-border bg-surface"}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">
                      Permiso B ·{" "}
                      {r.document.status === "active"
                        ? "En curso"
                        : r.document.status === "completed"
                          ? "Conseguido"
                          : "Archivado"}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {hh.title}
                      {r.document.municipality
                        ? ` · ${r.document.municipality}`
                        : ""}
                    </span>
                  </span>
                  {r.id === selected && <Icon name="check" />}
                </button>
              </li>
            );
          })}
        </ul>
        {j && (
          <div className="mt-6 space-y-1 border-t border-border pt-4">
            <h3 className="mb-1 text-sm font-bold text-muted-foreground">
              Este recorrido
            </h3>
            <MenuRow
              icon="edit"
              label="Editar datos del recorrido"
              detail={
                j.status === "completed"
                  ? "Cómo te lo sacaste, dónde, cuándo empezaste y cuándo lo conseguiste"
                  : "Cómo te lo sacas, dónde y cuándo empezaste"
              }
              onClick={() => {
                setJourneys(false);
                clearDirty();
                setForm({ type: "journey" });
              }}
            />
            <MenuRow
              icon="check"
              label="¿Está todo anotado?"
              detail="Revisa gastos y clases por separado"
              onClick={() => {
                setJourneys(false);
                clearDirty();
                setForm({ type: "coverage" });
              }}
            />
            {j.status !== "active" && !active.length && (
              <MenuRow
                icon="history"
                label="Volver a ponerlo en curso"
                detail="Si lo archivaste o lo marcaste como terminado por error"
                onClick={() => {
                  setJourneys(false);
                  reopen();
                }}
              />
            )}
            {j.status === "active" && (
              <MenuRow
                icon="flag"
                label="Ya tengo el carnet"
                onClick={() => {
                  setJourneys(false);
                  clearDirty();
                  setForm({ type: "complete" });
                }}
              />
            )}
            {j.status === "active" && (
              <MenuRow
                icon="archive"
                label="Archivar este recorrido"
                detail="Si lo dejaste. Se conserva todo"
                onClick={() =>
                  setConfirm({
                    title: "¿Archivar este recorrido?",
                    body: (
                      <>
                        <p>
                          Lo guardaremos en tus recorridos anteriores con todo
                          lo que has anotado. Dejará de aparecer como recorrido
                          en curso.
                        </p>
                        <p>Después podrás empezar uno nuevo.</p>
                      </>
                    ),
                    confirm: "Archivar recorrido",
                    onConfirm: async () => {
                      if (
                        await save(
                          {
                            ...j,
                            status: "abandoned",
                            obtained: { value: null, precision: "unknown" },
                          },
                          "Recorrido archivado",
                        )
                      ) {
                        setConfirm(null);
                        setJourneys(false);
                      } else setConfirm(null);
                    },
                  })
                }
              />
            )}
          </div>
        )}
        {!active.length && (
          <button
            type="button"
            className={`${btn()} mt-4 w-full`}
            onClick={() => {
              setJourneys(false);
              setOnboarding(true);
            }}
          >
            <Icon name="plus" className="h-4 w-4" /> Empezar un recorrido nuevo
          </button>
        )}
        <div className="mt-6 space-y-1 border-t border-border pt-4">
          <h3 className="mb-1 text-sm font-bold text-muted-foreground">
            Tu cuenta
          </h3>
          <MenuLink icon="user" label="Mi cuenta y privacidad" href="/cuenta" />
          <MenuLink
            icon="download"
            label="Descargar todos mis datos"
            href="/api/account/export"
            download
          />
        </div>
      </Sheet>

      {/* Entry detail */}
      <Sheet
        open={!!detail && !form}
        title={detail?.title ?? ""}
        onClose={() => setDetail(null)}
        footer={
          detail && j ? (
            <div className="flex gap-3">
              <button
                type="button"
                className={`${btn()} flex-1`}
                onClick={() => open(detail.kind, { entry: detail.entry })}
              >
                <Icon name="edit" className="h-4 w-4" /> Editar
              </button>
              <button
                type="button"
                className={btn({ variant: "secondary" })}
                onClick={() => askDelete(detail)}
              >
                <Icon name="trash" className="h-4 w-4" /> Eliminar
              </button>
            </div>
          ) : undefined
        }
      >
        {detail && j && (
          <Detail
            item={detail}
            j={j}
            today={TODAY}
            onOutcome={() =>
              open("exams", { entry: detail.entry, preset: "outcome" })
            }
            onEditMerged={(m) => open(m.kind, { entry: m.entry })}
            onDeleteMerged={(m) =>
              askDelete({
                ...detail,
                kind: m.kind,
                entry: m.entry,
                merged: undefined,
                title:
                  milestoneLabels[
                    (m.entry as { kind: keyof typeof milestoneLabels }).kind
                  ],
                sub: fmtDate(
                  (m.entry as { date: Parameters<typeof fmtDate>[0] }).date,
                  TODAY,
                ),
                amount: undefined,
              })
            }
          />
        )}
      </Sheet>

      {/* Forms */}
      <Sheet
        open={!!form}
        wide={form?.type === "entry" && form.kind === "payments"}
        title={
          !form
            ? ""
            : form.type === "entry"
              ? formFor[form.kind].title(form.isNew, form.preset)
              : form.type === "journey"
                ? "Tu recorrido"
                : form.type === "complete"
                  ? "¡Ya tienes el carnet!"
                  : "¿Está todo anotado?"
        }
        onClose={closeForm}
        footer={
          <div className="space-y-2">
            {formError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-control bg-danger-soft px-3 py-2 text-sm font-semibold text-danger"
              >
                <Icon
                  name={formError.includes("conexión") ? "offline" : "alert"}
                  className="mt-0.5 h-4 w-4"
                />
                {formError}
              </p>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                className={`${btnPrimaryLg} flex-1`}
                disabled={saving}
                aria-busy={saving}
                onClick={submit}
              >
                {saving
                  ? "Guardando…"
                  : formError?.includes("conexión")
                    ? "Reintentar"
                    : "Guardar"}
              </button>
              <button
                type="button"
                className={btn({ variant: "ghost", size: "lg" })}
                disabled={saving}
                onClick={closeForm}
              >
                Cancelar
              </button>
            </div>
          </div>
        }
      >
        {form && j && (
          <FormBody
            key={
              form.type === "entry"
                ? form.entry.id + (form.preset ?? "")
                : form.type
            }
            form={form}
            j={j}
            bind={(b) => {
              builder.current = b;
            }}
            dirty={markDirty}
            today={TODAY}
          />
        )}
      </Sheet>

      <ConfirmDialog spec={confirm} onClose={() => setConfirm(null)} />

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 sm:bottom-6"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="sheet-in flex items-center gap-2 rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-background shadow-raised"
          >
            <Icon name="check" className="h-4 w-4 text-primary" />
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}

function FormBody({
  form,
  j,
  bind,
  dirty,
  today: TODAY,
}: {
  form: FormState;
  j: Journey;
  bind: (b: () => Built) => void;
  dirty: () => void;
  today: string;
}) {
  if (form.type === "journey")
    return <JourneyForm journey={j} today={TODAY} bind={bind} dirty={dirty} />;
  if (form.type === "complete")
    return <CompleteForm journey={j} today={TODAY} bind={bind} dirty={dirty} />;
  if (form.type !== "entry")
    return <CoverageForm journey={j} bind={bind} dirty={dirty} />;
  const C = formFor[form.kind].C as unknown as (
    p: Record<string, unknown>,
  ) => ReactNode;
  return (
    <C
      journey={j}
      entry={form.entry}
      isNew={form.isNew}
      today={TODAY}
      bind={bind}
      dirty={dirty}
      preset={form.preset}
    />
  );
}
