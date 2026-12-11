import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { validateJourney, type EntryKind, type Journey, type JourneyEntry, type JourneyRow } from "../../../lib/mi-carnet/schema";
import { calculateJourney, completedWaitDays } from "../../../lib/mi-carnet/calculations";
import { newEntry } from "../../../components/mi-carnet/fields";
import { BrandMark } from "../../../components/brand/BrandMark";
import { personas, TODAY, type PersonaId } from "./fixtures";
import { Icon } from "./icons";
import { ConfirmDialog, Pill, Sheet, btn, btnPrimaryLg, linkBtn, type ConfirmSpec } from "./ui";
import { categoryLabels, fmtDate, hours, milestoneLabels, money, plural, resultLabels, schoolName, cap } from "./format";
import { dependents, headline, type Item, type Next } from "./situation";
import { CompleteForm, CoverageForm, JourneyForm, formFor, type Built } from "./forms";
import { Gastos, Historial, Practicas, Resumen, type Filter, type Tab } from "./screens";
import { Onboarding } from "./onboarding";
import type { Category } from "./format";

type Simulate = "ok" | "slow" | "offline" | "conflict" | "expired";
type FormState =
  | { type: "entry"; kind: EntryKind; entry: JourneyEntry; isNew: boolean; preset?: string }
  | { type: "journey" | "complete" | "coverage" };
type Toast = { id: number; text: string };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Schema messages are already Spanish; these read more naturally in forms. */
function friendly(message: string): string {
  if (message.includes("orden de las fechas")) return "Hay una fecha que no encaja con las demás (por ejemplo, algo anterior a empezar en esa autoescuela). Revísala.";
  if (message.includes("futuro")) return "Esa fecha todavía no ha llegado. Si es una cita, anótala como «Tengo fecha».";
  if (message.includes("gasto vinculado")) return "El pago elegido es de otra autoescuela o no es un pago.";
  if (message.includes("resumen")) return "Ya hay un total o detalles que se solaparían. Elige si quieres sustituirlos.";
  if (message.includes("periodo de autoescuela")) return "Esa autoescuela no es de este recorrido.";
  return message;
}

const tabs: Array<{ id: Tab; label: string; icon: string }> = [
  { id: "resumen", label: "Resumen", icon: "home" },
  { id: "gastos", label: "Gastos", icon: "wallet" },
  { id: "practicas", label: "Prácticas", icon: "car" },
  { id: "historial", label: "Historial", icon: "history" },
];

const isTab = (v: string | null): v is Tab => !!v && tabs.some((t) => t.id === v);
/** ?vista= is the approved URL contract. The prototype runs inside a sandboxed
 *  frame, so writes to history are best-effort and the URL is also shown in the toolbar. */
function readVista(): Tab {
  try { const v = new URLSearchParams(window.location.search).get("vista"); return isTab(v) ? v : "resumen"; } catch { return "resumen"; }
}
function writeVista(t: Tab, replace = false) {
  try {
    const url = new URL(window.location.href);
    if (t === "resumen") url.searchParams.delete("vista"); else url.searchParams.set("vista", t);
    window.history[replace ? "replaceState" : "pushState"]({ vista: t }, "", url);
  } catch { /* sandboxed: the toolbar still shows the URL */ }
}

export function App() {
  const [persona, setPersona] = useState<PersonaId>("active");
  const [rows, setRows] = useState<JourneyRow[]>(() => personas[0].rows());
  const [selected, setSelected] = useState<string>(() => rows[0]?.id ?? "");
  const [tab, setTab] = useState<Tab>(readVista);
  const [category, setCategory] = useState<Category | undefined>();
  const [filter, setFilter] = useState<Filter>("all");
  const [simulate, setSimulate] = useState<Simulate>("ok");
  const [loading, setLoading] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [onboarding, setOnboarding] = useState(rows.length === 0);
  const [form, setForm] = useState<FormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [detail, setDetail] = useState<Item | null>(null);
  const [addMenu, setAddMenu] = useState(false);
  const [journeys, setJourneys] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmSpec | null>(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [proto, setProto] = useState(true);
  const dirty = useRef(false);
  const builder = useRef<() => Built>(() => ({ ok: false }));
  useEffect(() => {
    const onPop = (e: PopStateEvent) => { const v = (e.state as { vista?: string } | null)?.vista ?? readVista(); setTab(isTab(v) ? v : "resumen"); setCategory(undefined); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const row = rows.find((r) => r.id === selected) ?? rows[0];
  const j = row?.document;
  const active = rows.filter((r) => r.document.status === "active");

  const toastSeq = useRef(0);
  const toast = (text: string) => {
    const id = ++toastSeq.current;
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  };

  function switchPersona(p: PersonaId) {
    const next = personas.find((x) => x.id === p)!.rows();
    setPersona(p);
    setLoading(true);
    setForm(null); setDetail(null); setAddMenu(false); setJourneys(false); setSignedOut(false);
    setTimeout(() => {
      setRows(next);
      setSelected(next[0]?.id ?? "");
      setOnboarding(next.length === 0);
      setTab("resumen"); writeVista("resumen", true); setCategory(undefined); setFilter("all");
      setLoading(false);
    }, 650);
  }

  /** Simulated save. Real app: POST /api/account/tracker with the same
   *  mutation id on retry and expected_revision for conflicts. */
  async function save(next: Journey, saved: string, isNewRow = false): Promise<boolean> {
    const checked = validateJourney(next, TODAY);
    if (!checked.success) {
      setFormError(friendly(checked.error.issues[0]?.message ?? "Revisa los datos."));
      return false;
    }
    if (saving) return false;
    setSaving(true);
    setFormError(null);
    await wait(simulate === "slow" ? 2600 : 600);
    setSaving(false);
    const outcome = simulate;
    if (outcome !== "ok" && outcome !== "slow") setSimulate("ok"); // one-shot failure
    if (outcome === "offline") {
      setFormError("No se ha podido guardar: parece que no tienes conexión. Lo que has escrito sigue aquí. Pulsa Guardar otra vez cuando vuelvas a tener red; no se duplicará.");
      return false;
    }
    if (outcome === "conflict") {
      setConfirm({
        title: "Este recorrido ha cambiado en otro dispositivo",
        body: <p>No hemos sobrescrito nada. Para no perder información, carga la versión guardada y vuelve a hacer tu cambio.</p>,
        cancel: "Seguir aquí", confirm: "Cargar versión guardada", tone: "primary",
        onConfirm: () => { setConfirm(null); dirty.current = false; setForm(null); toast("Versión guardada cargada"); },
      });
      return false;
    }
    if (outcome === "expired") {
      setConfirm({
        title: "Tu sesión ha caducado",
        body: <p>Por seguridad, vuelve a entrar. Lo que aún no se ha guardado se perderá al salir.</p>,
        cancel: "Quedarme aquí", confirm: "Volver a entrar", tone: "primary",
        onConfirm: () => { setConfirm(null); dirty.current = false; setForm(null); setDetail(null); setOnboarding(false); setSignedOut(true); },
      });
      return false;
    }
    // Existing server rule: changing the ledger resets reviewed coverage to partial.
    const prev = rows.find((r) => r.id === selected)?.document;
    const doc = checked.data;
    if (prev && !isNewRow) {
      if (JSON.stringify(prev.payments) !== JSON.stringify(doc.payments) && doc.expense_coverage.state === "complete") doc.expense_coverage = { state: "partial", reviewed_at: null };
      if (JSON.stringify(prev.lessons) !== JSON.stringify(doc.lessons) && doc.practice_coverage.state === "complete") doc.practice_coverage = { state: "partial", reviewed_at: null };
    }
    if (isNewRow) {
      const r: JourneyRow = { id: crypto.randomUUID(), user_id: "00000000-0000-4000-8000-0000000000aa", revision: 1, last_mutation_id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), document: doc };
      setRows((x) => [r, ...x]);
      setSelected(r.id);
    } else setRows((x) => x.map((r) => (r.id === selected ? { ...r, revision: r.revision + 1, document: doc } : r)));
    toast(saved);
    return true;
  }

  const closeForm = useCallback(() => {
    if (!dirty.current) { setForm(null); setFormError(null); return; }
    setConfirm({
      title: "¿Descartar los cambios?",
      body: <p>Lo que has escrito en este formulario no se ha guardado y se perderá.</p>,
      cancel: "Seguir editando", confirm: "Descartar cambios",
      onConfirm: () => { setConfirm(null); dirty.current = false; setForm(null); setFormError(null); },
    });
  }, []);

  function open(kind: EntryKind, opts: { entry?: JourneyEntry; preset?: string } = {}) {
    if (!j) return;
    dirty.current = false;
    setFormError(null);
    setAddMenu(false);
    setDetail(null);
    const entry = opts.entry ?? newEntry(kind);
    setForm({ type: "entry", kind, entry, isNew: !opts.entry, preset: opts.preset });
  }

  async function submit() {
    if (!j || saving) return;
    const built = builder.current();
    if (!built.ok) { setFormError(null); return; }
    if (built.replace) {
      const r = built.replace;
      const what = r.dimension === "cost" ? "gastos" : "clases";
      setConfirm({
        title: `¿Sustituir tus ${what} por este total?`,
        body: (
          <>
            <p>Tienes {plural(r.count, "cosa anotada", "cosas anotadas")} que se contarían dos veces. Si sigues, se borran y queda solo el total.</p>
            <p className="text-muted-foreground">Las clases y los exámenes que salían de esos pagos se quedan, pero ya no salen de ningún pago. No se puede deshacer.</p>
          </>
        ),
        confirm: `Sustituir ${what}`,
        onConfirm: async () => {
          const s = built.journey.summaries[built.journey.summaries.length - 1];
          const sum = form?.type === "entry" ? built.journey.summaries.find((x) => x.id === (form.entry as JourneyEntry).id)! : s;
          const scope = sum.school_period_id;
          const match = (e: { school_period_id: string | null }) => scope === null || e.school_period_id === scope;
          const others = built.journey.summaries.filter((x) => x.id === sum.id || !(x.dimension === sum.dimension && (scope === null || x.school_period_id === null || x.school_period_id === scope)));
          let next: Journey;
          if (sum.dimension === "cost") {
            const removed = new Set(built.journey.payments.filter((p) => p.kind === "paid" && match(p)).map((p) => p.id));
            next = { ...built.journey, summaries: others, payments: built.journey.payments.filter((p) => !removed.has(p.id)), lessons: built.journey.lessons.map((l) => ({ ...l, payment_id: l.payment_id && removed.has(l.payment_id) ? null : l.payment_id })), exams: built.journey.exams.map((e) => ({ ...e, payment_id: e.payment_id && removed.has(e.payment_id) ? null : e.payment_id })) };
          } else next = { ...built.journey, summaries: others, lessons: built.journey.lessons.filter((l) => !match(l)) };
          if (await save(next, "Total guardado")) { setConfirm(null); dirty.current = false; setForm(null); }
          else setConfirm(null);
        },
      });
      return;
    }
    if (await save(built.journey, built.saved)) { dirty.current = false; setForm(null); }
  }

  function reopen() {
    if (!j || active.length) return;
    setConfirm({
      title: "¿Volver a ponerlo en curso?",
      body: <p>Volverá a ser tu recorrido actual, con todo lo que anotaste.{j.status === "completed" ? " Se quita la fecha en la que conseguiste el carnet." : ""}</p>,
      confirm: "Ponerlo en curso", tone: "primary",
      onConfirm: async () => { if (await save({ ...j, status: "active", obtained: { value: null, precision: "unknown" } }, "Recorrido en curso otra vez")) setConfirm(null); else setConfirm(null); },
    });
  }

  function askDelete(item: Item) {
    if (!j) return;
    const deps = dependents(j, item.kind, item.entry.id);
    const noun = item.kind === "payments" ? "gasto" : item.kind === "lessons" ? "clase" : item.kind === "exams" ? "examen" : item.kind === "waits" ? "espera" : item.kind === "periods" ? "autoescuela" : item.kind === "summaries" ? "total" : "paso";
    const art = ["clase", "espera", "autoescuela"].includes(noun) ? "esta" : "este";
    if (deps.length) {
      setConfirm({
        title: `Aún no se puede eliminar ${art} ${noun}`,
        body: <><p>Tiene {deps.join(" y ")}. Si lo borramos, se quedarían a medias.</p><p>Abre cada uno y cambia de dónde sale, o bórralos antes.</p></>,
        secondary: item.kind === "payments" ? { label: "Ver clases", run: () => { setDetail(null); nav("practicas"); } } : undefined,
      });
      return;
    }
    const next: Journey = { ...j, [item.kind]: (j[item.kind] as JourneyEntry[]).filter((e) => e.id !== item.entry.id) };
    const before = calculateJourney(j, TODAY);
    const after = calculateJourney(next, TODAY);
    setConfirm({
      title: `¿Eliminar ${art} ${noun}?`,
      body: (
        <>
          <p className="rounded-control bg-muted px-3 py-2"><strong>{item.title}</strong><br /><span className="text-muted-foreground">{item.sub}{item.amount ? ` · ${item.amount.text}` : ""}</span></p>
          {item.kind === "payments" && before.spendCents !== after.spendCents && (
            <p>Lo que llevas gastado pasará de {before.spendCents === null ? "—" : money(before.spendCents)} a {after.spendCents === null ? "nada anotado" : money(after.spendCents)}.</p>
          )}
          {item.kind === "lessons" && <p>Tus clases pasarán de {before.lessonCount ?? 0} a {after.lessonCount ?? 0}.</p>}
          <p>No se puede deshacer.</p>
        </>
      ),
      confirm: `Eliminar ${noun}`,
      onConfirm: async () => {
        if (await save(next, `${cap(noun)} eliminad${["clase", "espera", "autoescuela"].includes(noun) ? "a" : "o"}`)) { setConfirm(null); setDetail(null); }
        else setConfirm(null);
      },
    });
  }

  function act(n: Next) {
    const t = n.target;
    if ("review" in t) { dirty.current = false; setForm({ type: "coverage" }); return; }
    if ("journey" in t) { setForm({ type: "journey" }); return; }
    const entry = t.entryId ? (j![t.kind] as JourneyEntry[]).find((e) => e.id === t.entryId) : undefined;
    open(t.kind, { entry, preset: t.entryId && t.kind === "exams" ? "outcome" : t.preset });
  }

  const nav = (t: Tab, extra?: { category?: Category; filter?: Filter }) => {
    if (t !== tab) writeVista(t);
    setTab(t);
    setCategory(extra?.category);
    if (extra?.filter) setFilter(extra.filter);
    window.scrollTo({ top: 0 });
  };

  /* ───────────── render ───────────── */

  return (
    <div className="min-h-dvh pb-24 sm:pb-10">
      {proto && (
        <div className="border-b border-[#2a2c2e] bg-foreground text-background">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm">
            <span className="font-bold">Prototipo · datos de ejemplo, nada se guarda</span>
            <label className="flex min-w-0 items-center gap-2">
              <span className="text-[#c9c4ba]">Persona</span>
              <select value={persona} onChange={(e) => switchPersona(e.target.value as PersonaId)} className="min-h-9 w-full min-w-0 max-w-[15rem] rounded-md border border-[#55524c] bg-[#1d1f20] px-2 text-background">
                {personas.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 items-center gap-2">
              <span className="text-[#c9c4ba]">Al guardar</span>
              <select value={simulate} onChange={(e) => setSimulate(e.target.value as Simulate)} className="min-h-9 w-full min-w-0 max-w-[15rem] rounded-md border border-[#55524c] bg-[#1d1f20] px-2 text-background">
                <option value="ok">Funciona</option>
                <option value="slow">Tarda (conexión lenta)</option>
                <option value="offline">Falla: sin conexión</option>
                <option value="conflict">Falla: cambiado en otro dispositivo</option>
                <option value="expired">Falla: sesión caducada</option>
              </select>
            </label>
            <span className="min-w-0 truncate font-mono text-xs text-[#c9c4ba]" aria-label="Dirección simulada">cerofallos.es/mi-carnet{tab !== "resumen" ? `?vista=${tab}` : ""}</span>
            <button type="button" onClick={() => setProto(false)} className="min-h-9 rounded-md px-2 text-[#c9c4ba] underline">Ocultar</button>
          </div>
        </div>
      )}

      {/* Existing site header, simplified */}
      <div className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <BrandMark size="md" href={null} />
          <span className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border-strong bg-surface px-4 text-sm font-semibold"><span aria-hidden>☰</span> Menú</span>
        </div>
      </div>

      {signedOut ? (
        <main className="mx-auto max-w-md px-4 py-16 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-muted"><Icon name="lock" /></span>
          <h1 className="mt-4 text-2xl font-bold">Tu sesión ha caducado</h1>
          <p className="mt-2 text-muted-foreground">Por seguridad hemos ocultado tus datos de este dispositivo. Vuelve a entrar para verlos.</p>
          <button type="button" className={`${btnPrimaryLg} mt-6`} onClick={() => setSignedOut(false)}>Entrar con mi correo</button>
        </main>
      ) : loading ? (
        <Skeleton />
      ) : onboarding || !j ? (
        <Onboarding
          today={TODAY}
          firstRun={rows.length === 0}
          saving={saving}
          error={formError}
          onCancel={(isDirty) => {
            const leave = () => { setFormError(null); if (rows.length) setOnboarding(false); else switchPersona("first-run"); };
            if (!isDirty) return leave();
            setConfirm({ title: "¿Salir sin crear el recorrido?", body: <p>Se perderán las respuestas de estos pasos. No hemos guardado nada todavía.</p>, cancel: "Seguir", confirm: "Salir y descartar", onConfirm: () => { setConfirm(null); leave(); } });
          }}
          onCreate={async (doc) => { if (await save(doc, "Recorrido creado", true)) { setOnboarding(false); nav("resumen"); } }}
        />
      ) : (
        <>
          {/* App header */}
          <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:h-16">
              <h1 className="whitespace-nowrap text-xl font-bold tracking-tight sm:text-2xl">Mi carnet</h1>
              <button type="button" onClick={() => setJourneys(true)} className="inline-flex min-h-10 min-w-0 items-center gap-1 rounded-full border border-border-strong bg-surface px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2" aria-label="Cambiar o gestionar recorrido">
                <span className="truncate"><span className="hidden sm:inline">Permiso B · </span>{j.status === "active" ? "En curso" : j.status === "completed" ? "Conseguido" : "Archivado"}</span>
                <Icon name="down" className="h-4 w-4" />
              </button>
              <nav aria-label="Secciones de Mi carnet" className="ml-auto hidden items-center gap-1 md:flex">
                {tabs.map((t) => (
                  <button key={t.id} type="button" aria-current={tab === t.id ? "page" : undefined} onClick={() => nav(t.id)} className={`min-h-11 rounded-full px-4 text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 ${tab === t.id ? "bg-foreground text-background" : "hover:bg-muted"}`}>{t.label}</button>
                ))}
              </nav>
              <span className="ml-auto hidden sm:block md:ml-2">
                <button type="button" onClick={() => setAddMenu(true)} className={btn()}><Icon name="plus" className="h-4 w-4" /> Añadir</button>
              </span>
            </div>
          </header>

          <main className="mx-auto max-w-6xl px-4 pt-4 sm:pt-6">
            <h2 className="sr-only">{tabs.find((t) => t.id === tab)!.label}</h2>
            {j.status !== "active" && (
              <div className="mb-5 flex items-start gap-3 rounded-card bg-muted px-4 py-3">
                <Icon name={j.status === "abandoned" ? "archive" : "flag"} className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p>
                    <span className="font-semibold">{j.status === "abandoned" ? "Este recorrido está archivado." : "Este recorrido ya está terminado."}</span>{" "}
                    <span className="text-muted-foreground">Puedes corregir lo que anotaste: añadir, editar o borrar.</span>
                  </p>
                  {active.find((r) => r.id !== selected) ? (
                    <button type="button" className={`${linkBtn} min-h-10`} onClick={() => { setSelected(active[0].id); nav("resumen"); }}>Ir al recorrido actual</button>
                  ) : !active.length && (
                    <button type="button" className={`${linkBtn} min-h-10`} onClick={reopen}>Volver a ponerlo en curso</button>
                  )}
                </div>
              </div>
            )}
            {tab === "resumen" && <Resumen j={j} today={TODAY} open={open} nav={nav} openItem={setDetail} act={act} />}
            {tab === "gastos" && <Gastos j={j} today={TODAY} openItem={setDetail} category={category} nav={nav} review={() => { dirty.current = false; setForm({ type: "coverage" }); }} open={open} />}
            {tab === "practicas" && <Practicas j={j} today={TODAY} openItem={setDetail} open={open} />}
            {tab === "historial" && <Historial j={j} today={TODAY} openItem={setDetail} filter={filter} setFilter={setFilter} />}
            <p className="mt-8 flex items-center gap-2 border-t border-border pt-4 text-sm text-muted-foreground"><Icon name="lock" className="h-4 w-4" /> Solo tú ves tu recorrido. Necesitas conexión para guardar.</p>
          </main>

          {/* Mobile bottom navigation with central Añadir */}
          <nav aria-label="Secciones de Mi carnet" className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
            <div className="mx-auto grid max-w-lg grid-cols-5">
              {[tabs[0], tabs[1], null, tabs[2], tabs[3]].map((t) =>
                t ? (
                  <button key={t.id} type="button" aria-current={tab === t.id ? "page" : undefined} onClick={() => nav(t.id)} className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-[12px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px]">
                    <span className={`grid h-8 w-12 place-items-center rounded-full ${tab === t.id ? "bg-muted" : ""}`}><Icon name={t.icon} className="h-[22px] w-[22px]" /></span>
                    <span className={tab === t.id ? "" : "text-muted-foreground"}>{t.label}</span>
                  </button>
                ) : (
                  <div key="add" className="grid place-items-center">
                    <button type="button" onClick={() => setAddMenu(true)} aria-label="Añadir" className="grid h-14 w-14 -translate-y-3 place-items-center rounded-full border border-primary-hover bg-primary shadow-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:border-border disabled:bg-muted disabled:shadow-none">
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
      <Sheet open={addMenu} title="¿Qué quieres anotar?" onClose={() => setAddMenu(false)}>
        <div className="grid grid-cols-3 gap-2">
          {([["payments", "wallet", "Gasto"], ["lessons", "car", "Clase práctica"], ["exams", "exam", "Examen"]] as const).map(([k, ic, l]) => (
            <button key={k} type="button" onClick={() => open(k)} className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-card border border-border-strong bg-surface p-3 text-center font-semibold leading-tight hover:border-foreground focus-visible:outline focus-visible:outline-2">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-muted"><Icon name={ic} /></span>{l}
            </button>
          ))}
        </div>
        <h3 className="mb-1 mt-6 text-sm font-bold text-muted-foreground">Otras cosas</h3>
        <ul className="divide-y divide-border">
          {([
            ["waits", "clock", "Una espera", "Primera clase o fecha de examen"],
            ["periods", "school", j && j.periods.some((p) => !p.end.value) ? "Cambio de autoescuela" : "Autoescuela", "Dónde y desde cuándo"],
            ["milestones", "flag", "Un momento importante", "Matrícula, aprobado, carnet…"],
            ["summaries", "sum", "Totales aproximados", "Si no tienes el detalle"],
          ] as const).map(([k, ic, l, d]) => (
            <li key={k}>
              <button type="button" onClick={() => open(k)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left focus-visible:outline focus-visible:outline-2">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-muted"><Icon name={ic} /></span>
                <span className="flex-1"><span className="block font-semibold">{l}</span><span className="block text-sm text-muted-foreground">{d}</span></span>
                <Icon name="right" className="h-4 w-4 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      </Sheet>

      {/* Journeys & account */}
      <Sheet open={journeys} title="Tus recorridos" onClose={() => setJourneys(false)}>
        <ul className="space-y-2">
          {rows.map((r) => {
            const hh = headline(r.document, TODAY);
            return (
              <li key={r.id}>
                <button type="button" aria-current={r.id === selected} onClick={() => { setSelected(r.id); setJourneys(false); nav("resumen"); }} className={`flex w-full items-center gap-3 rounded-card border p-4 text-left focus-visible:outline focus-visible:outline-2 ${r.id === selected ? "border-foreground bg-surface ring-1 ring-foreground" : "border-border bg-surface"}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">Permiso B · {r.document.status === "active" ? "En curso" : r.document.status === "completed" ? "Conseguido" : "Archivado"}</span>
                    <span className="block text-sm text-muted-foreground">{hh.title}{r.document.municipality ? ` · ${r.document.municipality}` : ""}</span>
                  </span>
                  {r.id === selected && <Icon name="check" />}
                </button>
              </li>
            );
          })}
        </ul>
        {j && (
          <div className="mt-6 space-y-1 border-t border-border pt-4">
            <h3 className="mb-1 text-sm font-bold text-muted-foreground">Este recorrido</h3>
            <MenuRow icon="edit" label="Editar datos del recorrido" detail={j.status === "completed" ? "Cómo te lo sacaste, dónde, cuándo empezaste y cuándo lo conseguiste" : "Cómo te lo sacas, dónde y cuándo empezaste"} onClick={() => { setJourneys(false); dirty.current = false; setForm({ type: "journey" }); }} />
            <MenuRow icon="check" label="¿Está todo anotado?" detail="Revisa gastos y clases por separado" onClick={() => { setJourneys(false); dirty.current = false; setForm({ type: "coverage" }); }} />
            {j.status !== "active" && !active.length && <MenuRow icon="history" label="Volver a ponerlo en curso" detail="Si lo archivaste o lo marcaste como terminado por error" onClick={() => { setJourneys(false); reopen(); }} />}
            {j.status === "active" && <MenuRow icon="flag" label="Ya tengo el carnet" onClick={() => { setJourneys(false); dirty.current = false; setForm({ type: "complete" }); }} />}
            {j.status === "active" && (
              <MenuRow icon="archive" label="Archivar este recorrido" detail="Si lo dejaste. Se conserva todo" onClick={() => setConfirm({
                title: "¿Archivar este recorrido?",
                body: <><p>Lo guardaremos en tus recorridos anteriores con todo lo que has anotado. Dejará de aparecer como recorrido en curso.</p><p>Después podrás empezar uno nuevo.</p></>,
                confirm: "Archivar recorrido",
                onConfirm: async () => { if (await save({ ...j, status: "abandoned", obtained: { value: null, precision: "unknown" } }, "Recorrido archivado")) { setConfirm(null); setJourneys(false); } else setConfirm(null); },
              })} />
            )}
          </div>
        )}
        {!active.length && (
          <button type="button" className={`${btn()} mt-4 w-full`} onClick={() => { setJourneys(false); setOnboarding(true); }}><Icon name="plus" className="h-4 w-4" /> Empezar un recorrido nuevo</button>
        )}
        <div className="mt-6 space-y-1 border-t border-border pt-4">
          <h3 className="mb-1 text-sm font-bold text-muted-foreground">Tu cuenta</h3>
          <MenuRow icon="user" label="Mi cuenta y privacidad" onClick={() => toast("En la app real abre /cuenta")} />
          <MenuRow icon="download" label="Descargar todos mis datos" onClick={() => toast("En la app real descarga tu exportación")} />
        </div>
      </Sheet>

      {/* Entry detail */}
      <Sheet open={!!detail && !form} title={detail?.title ?? ""} onClose={() => setDetail(null)} footer={detail && j ? (
        <div className="flex gap-3">
          <button type="button" className={`${btn()} flex-1`} onClick={() => open(detail.kind, { entry: detail.entry })}><Icon name="edit" className="h-4 w-4" /> Editar</button>
          <button type="button" className={btn({ variant: "secondary" })} onClick={() => askDelete(detail)}><Icon name="trash" className="h-4 w-4" /> Eliminar</button>
        </div>
      ) : undefined}>
        {detail && j && (
          <Detail item={detail} j={j} onOutcome={() => open("exams", { entry: detail.entry, preset: "outcome" })}
            onEditMerged={(m) => open(m.kind, { entry: m.entry })}
            onDeleteMerged={(m) => askDelete({ ...detail, kind: m.kind, entry: m.entry, merged: undefined, title: milestoneLabels[(m.entry as { kind: keyof typeof milestoneLabels }).kind], sub: fmtDate((m.entry as { date: Parameters<typeof fmtDate>[0] }).date, TODAY), amount: undefined })} />
        )}
      </Sheet>

      {/* Forms */}
      <Sheet
        open={!!form}
        wide={form?.type === "entry" && form.kind === "payments"}
        title={!form ? "" : form.type === "entry" ? formFor[form.kind].title(form.isNew, form.preset) : form.type === "journey" ? "Tu recorrido" : form.type === "complete" ? "¡Ya tienes el carnet!" : "¿Está todo anotado?"}
        onClose={closeForm}
        footer={
          <div className="space-y-2">
            {formError && <p role="alert" className="flex items-start gap-2 rounded-control bg-danger-soft px-3 py-2 text-sm font-semibold text-danger"><Icon name={formError.includes("conexión") ? "offline" : "alert"} className="mt-0.5 h-4 w-4" />{formError}</p>}
            <div className="flex gap-3">
              <button type="button" className={`${btnPrimaryLg} flex-1`} disabled={saving} aria-busy={saving} onClick={submit}>
                {saving ? "Guardando…" : formError?.includes("conexión") ? "Reintentar" : "Guardar"}
              </button>
              <button type="button" className={btn({ variant: "ghost", size: "lg" })} disabled={saving} onClick={closeForm}>Cancelar</button>
            </div>
          </div>
        }
      >
        {form && j && (
          <FormBody key={form.type === "entry" ? form.entry.id + (form.preset ?? "") : form.type} form={form} j={j} bind={(b) => { builder.current = b; }} dirty={() => { dirty.current = true; }} />
        )}
      </Sheet>

      <ConfirmDialog spec={confirm} onClose={() => setConfirm(null)} />

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 sm:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} className="sheet-in flex items-center gap-2 rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-background shadow-raised"><Icon name="check" className="h-4 w-4 text-primary" />{t.text}</div>
        ))}
      </div>
      {!proto && <button type="button" onClick={() => setProto(true)} className="fixed left-3 top-3 z-50 rounded-full bg-foreground px-3 py-1.5 text-xs font-semibold text-background">Prototipo</button>}
    </div>
  );
}

function FormBody({ form, j, bind, dirty }: { form: FormState; j: Journey; bind: (b: () => Built) => void; dirty: () => void }) {
  if (form.type === "journey") return <JourneyForm journey={j} today={TODAY} bind={bind} dirty={dirty} />;
  if (form.type === "complete") return <CompleteForm journey={j} today={TODAY} bind={bind} dirty={dirty} />;
  if (form.type !== "entry") return <CoverageForm journey={j} bind={bind} dirty={dirty} />;
  const C = formFor[form.kind].C as unknown as (p: Record<string, unknown>) => ReactNode;
  return <C journey={j} entry={form.entry} isNew={form.isNew} today={TODAY} bind={bind} dirty={dirty} preset={form.preset} />;
}

function MenuRow({ icon, label, detail, onClick }: { icon: string; label: string; detail?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-14 w-full items-center gap-3 rounded-control px-1 py-2 text-left hover:bg-muted focus-visible:outline focus-visible:outline-2">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-muted"><Icon name={icon} /></span>
      <span className="flex-1"><span className="block font-semibold">{label}</span>{detail && <span className="block text-sm text-muted-foreground">{detail}</span>}</span>
      <Icon name="right" className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}

type Merged = NonNullable<Item["merged"]>;
function Detail({ item, j, onOutcome, onEditMerged, onDeleteMerged }: { item: Item; j: Journey; onOutcome: () => void; onEditMerged: (m: Merged) => void; onDeleteMerged: (m: Merged) => void }) {
  const t = TODAY;
  const rows: Array<[string, string]> = [];
  const e = item.entry as Record<string, unknown>;
  const school = schoolName(j, (e.school_period_id as string | null) ?? null);
  if (item.kind === "payments") {
    const p = j.payments.find((x) => x.id === item.entry.id)!;
    rows.push(["Tipo", p.kind === "quote" ? "Presupuesto (no suma)" : p.direction === "refund" ? "Devolución" : "Pago"]);
    rows.push(["Importe", p.amount_cents === null ? "No lo sé" : `${money(p.amount_cents)}${p.precision === "estimated" ? " (aproximado)" : ""}`]);
    rows.push(["Concepto", categoryLabels[p.category]]);
    rows.push(["Fecha", cap(fmtDate(p.date, t, true))]);
    if (p.purchased_minutes) rows.push(["Clases compradas", hours(p.purchased_minutes)]);
    const deps = dependents(j, "payments", p.id);
    if (deps.length) rows.push(["Relacionado", deps.join(", ")]);
  } else if (item.kind === "lessons") {
    const l = j.lessons.find((x) => x.id === item.entry.id)!;
    rows.push(["Clases", String(l.count)]);
    rows.push([l.count > 1 ? "Desde" : "Fecha", cap(fmtDate(l.date, t, true))]);
    if (l.count > 1) rows.push(["Hasta", cap(fmtDate(l.end_date, t, true))]);
    rows.push(["Duración", l.minutes_per_lesson ? `${l.minutes_per_lesson} min${l.count > 1 ? " cada una" : ""}` : "No lo sé"]);
    const p = l.payment_id ? j.payments.find((x) => x.id === l.payment_id) : null;
    rows.push(["Sale de", p ? `${categoryLabels[p.category]} de ${p.amount_cents !== null ? money(p.amount_cents) : "importe sin anotar"}` : "No sale de ningún pack"]);
    if (l.estimated) rows.push(["Precisión", "Aproximado"]);
  } else if (item.kind === "exams") {
    const x = j.exams.find((y) => y.id === item.entry.id)!;
    rows.push(["Examen", x.kind === "theory" ? "Teórico" : "Práctico"]);
    rows.push(["Estado", x.status === "scheduled" ? "Con fecha" : x.status === "completed" ? "Ya te examinaste" : "Cancelado"]);
    rows.push([x.status === "completed" ? "Fecha" : "Fecha prevista", cap(fmtDate(x.status === "completed" ? x.taken : x.scheduled, t, true))]);
    if (x.status === "completed") rows.push(["Resultado", resultLabels[x.result ?? "unknown"]]);
    const p = x.payment_id ? j.payments.find((y) => y.id === x.payment_id) : null;
    if (p) rows.push(["Pagado con", `${categoryLabels[p.category]} · ${p.amount_cents !== null ? money(p.amount_cents) : "sin importe"}`]);
  } else if (item.kind === "waits") {
    const w = j.waits.find((y) => y.id === item.entry.id)!;
    rows.push(["Esperando", w.kind === "first_practice" ? "La primera clase práctica" : "Fecha para el examen práctico"]);
    rows.push(["Lo pediste", cap(fmtDate(w.requested, t, true))]);
    if (w.ready.value) rows.push(["Listo/a desde", cap(fmtDate(w.ready, t, true))]);
    if (w.quoted_from.value) rows.push(["Te dijeron", w.quoted_to.value ? `Entre ${fmtDate(w.quoted_from, t)} y ${fmtDate(w.quoted_to, t)}` : fmtDate(w.quoted_from, t)]);
    const done = completedWaitDays(j, w);
    rows.push(["Estado", w.status === "active" ? `Sigues esperando${w.requested.value && w.requested.precision === "exact" ? ` · ${Math.round((Date.parse(t) - Date.parse(w.requested.value)) / 864e5)} días` : ""}` : w.status === "completed" ? `Terminada${done !== null ? ` en ${done} días` : ""}` : "Cancelada"]);
    rows.push(["Confirmado por última vez", cap(fmtDate(w.as_of, t, true))]);
  } else if (item.kind === "periods") {
    const p = j.periods.find((y) => y.id === item.entry.id)!;
    rows.push(["Nombre", p.private_label ?? "Sin nombre"]);
    rows.push(["Lugar", [p.municipality, p.province].filter(Boolean).join(", ") || "Sin indicar"]);
    rows.push(["Desde", cap(fmtDate(p.start, t, true))]);
    rows.push(["Hasta", p.end.value ? cap(fmtDate(p.end, t, true)) : "Sigues aquí"]);
  } else if (item.kind === "milestones") {
    const m = j.milestones.find((y) => y.id === item.entry.id)!;
    rows.push(["Qué pasó", milestoneLabels[m.kind]]);
    rows.push(["Fecha", cap(fmtDate(m.date, t, true))]);
  } else if (item.kind === "summaries") {
    const s = j.summaries.find((y) => y.id === item.entry.id)!;
    rows.push(["Total", item.amount?.text ?? ""]);
    rows.push(["Abarca", school ?? "Todo el recorrido"]);
    if (s.dimension === "practice") rows.push(["Minutos", s.minutes === null ? "No lo sé" : hours(s.minutes)]);
  }
  if (school && item.kind !== "periods" && item.kind !== "summaries") rows.push(["Autoescuela", school]);
  const scheduled = item.kind === "exams" && j.exams.find((y) => y.id === item.entry.id)?.status === "scheduled";
  return (
    <div className="space-y-5">
      {item.amount && item.kind === "payments" && <p className="stat-number text-4xl font-extrabold tracking-tight">{item.amount.text}</p>}
      {item.pill && <Pill {...item.pill} />}
      <dl className="divide-y divide-border rounded-card border border-border">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      {item.merged && item.merged.kind === "milestones" && (() => {
        const m = item.merged.entry as Journey["milestones"][number];
        return (
          <div className="rounded-control bg-muted px-4 py-3">
            <p className="font-semibold">También lo anotaste como paso del recorrido</p>
            <p className="text-sm text-muted-foreground">{milestoneLabels[m.kind]} · {cap(fmtDate(m.date, t, true))}. En tu historial sale una sola vez; aquí puedes corregir cada uno por separado.</p>
            <div className="mt-1 flex flex-wrap gap-x-5">
              <button type="button" className={`${linkBtn} text-sm`} onClick={() => onEditMerged(item.merged!)}>Editar el paso</button>
              <button type="button" className={`${linkBtn} text-sm`} onClick={() => onDeleteMerged(item.merged!)}>Eliminar el paso</button>
            </div>
          </div>
        );
      })()}
      {scheduled && j.status === "active" && (
        <button type="button" className={`${btn()} w-full`} onClick={onOutcome}>Ya me he examinado: anotar resultado</button>
      )}
    </div>
  );
}

function Skeleton() {
  const b = "animate-pulse rounded-card bg-muted";
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6" aria-busy="true" aria-label="Cargando tu recorrido">
      <div className={`${b} h-8 w-40`} />
      <div className="mt-6 grid gap-4 lg:grid-cols-12">
        <div className={`${b} h-64 lg:col-span-7`} />
        <div className="grid grid-cols-2 gap-4 lg:col-span-5"><div className={`${b} h-40`} /><div className={`${b} h-40`} /></div>
        <div className={`${b} h-56 lg:col-span-12`} />
      </div>
      <p className="sr-only">Cargando…</p>
    </div>
  );
}
