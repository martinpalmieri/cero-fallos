"use client";
// Guided first run (#001). One question per screen, branching on the learner's
// real situation. Answers live only in React state; nothing is written until
// "Crear mi recorrido". Choices never create records by themselves: every
// record listed in the review comes from an explicit answer.
import { useState, type ReactNode } from "react";
import {
  emptyJourney,
  type EvidenceDate,
  type Journey,
} from "@/lib/mi-carnet/schema";
import { fmtDate, money, plural } from "@/lib/mi-carnet/format";
import {
  btn,
  btnPrimaryLg,
  Check,
  Choice,
  DateInput,
  Field,
  input,
  LocationPicker,
  MoneyField,
  NumberField,
} from "./ui";
import { Icon } from "./icons";

type Situation = "starting" | "practising" | "done";
type Answers = {
  situation: Situation | null;
  mode: "school" | "independent" | "unknown" | null;
  province: string | null;
  municipality: string | null;
  school: string;
  theory: EvidenceDate | "skip" | null;
  lessons: "none" | "count" | "unknown" | null;
  lessonCount: number | null;
  obtained: EvidenceDate;
  started: EvidenceDate;
  cost: { cents: number | null; unknown: boolean; approx: boolean };
  practice: { count: number | null; unknown: boolean; approx: boolean };
};
const initial: Answers = {
  situation: null,
  mode: null,
  province: null,
  municipality: null,
  school: "",
  theory: null,
  lessons: null,
  lessonCount: null,
  obtained: { value: null, precision: "unknown" },
  started: { value: null, precision: "unknown" },
  cost: { cents: null, unknown: false, approx: true },
  practice: { count: null, unknown: false, approx: true },
};
type Step =
  | "situation"
  | "mode"
  | "where"
  | "started"
  | "theory"
  | "lessons"
  | "obtained"
  | "cost"
  | "practice"
  | "review";

function steps(a: Answers): Step[] {
  const s: Step[] = ["situation", "mode", "where", "started"];
  if (a.situation === "practising") s.push("theory", "lessons");
  if (a.situation === "done") s.push("obtained", "cost", "practice");
  return [...s, "review"];
}

export function buildJourney(a: Answers, newId: () => string): Journey {
  const j: Journey = {
    ...emptyJourney(),
    status: a.situation === "done" ? "completed" : "active",
    mode: a.mode ?? "unknown",
    province: a.province,
    municipality: a.municipality,
    started: a.started,
  };
  const period = a.mode === "school" ? newId() : null;
  if (period)
    j.periods.push({
      id: period,
      private_label: a.school.trim() || null,
      province: a.province,
      municipality: a.municipality,
      start: { value: null, precision: "unknown" },
      end: { value: null, precision: "unknown" },
    });
  if (a.situation === "practising") {
    if (a.theory && a.theory !== "skip")
      j.milestones.push({
        id: newId(),
        school_period_id: period,
        kind: "theory_pass",
        date: a.theory,
      });
    if (a.lessons === "count" && a.lessonCount)
      j.lessons.push({
        id: newId(),
        school_period_id: period,
        date: { value: null, precision: "unknown" },
        end_date: { value: null, precision: "unknown" },
        count: a.lessonCount,
        minutes_per_lesson: null,
        estimated: true,
        payment_id: null,
      });
  }
  if (a.situation === "done") {
    j.obtained = a.obtained;
    if (!a.cost.unknown && a.cost.cents !== null)
      j.summaries.push({
        id: newId(),
        school_period_id: null,
        dimension: "cost",
        amount_cents: a.cost.cents,
        amount_precision: a.cost.approx ? "estimated" : "exact",
        count: null,
        count_precision: "unknown",
        minutes: null,
        minutes_precision: "unknown",
      });
    if (!a.practice.unknown && a.practice.count !== null)
      j.summaries.push({
        id: newId(),
        school_period_id: null,
        dimension: "practice",
        amount_cents: null,
        amount_precision: "unknown",
        count: a.practice.count,
        count_precision: a.practice.approx ? "estimated" : "exact",
        minutes: null,
        minutes_precision: "unknown",
      });
  }
  return j;
}

function Q({
  title,
  why,
  children,
}: {
  title: string;
  why: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby="q-title" className="space-y-6">
      <div className="space-y-2">
        <h1
          id="q-title"
          tabIndex={-1}
          className="text-[1.75rem] font-bold leading-tight tracking-tight sm:text-[2.25rem]"
        >
          {title}
        </h1>
        <p className="text-[17px] leading-relaxed text-muted-foreground">
          {why}
        </p>
      </div>
      {children}
    </section>
  );
}

export function Onboarding({
  today,
  onCancel,
  onCreate,
  onDirty,
  saving,
  error,
  firstRun,
}: {
  today: string;
  onCancel: (dirty: boolean) => void;
  onCreate: (j: Journey) => void;
  onDirty: () => void;
  saving: boolean;
  error: string | null;
  firstRun: boolean;
}) {
  const [a, setA] = useState<Answers>(initial);
  const [at, setAt] = useState<Step>("situation");
  const [returnTo, setReturnTo] = useState<Step | null>(null);
  const [err, setErr] = useState("");
  const list = steps(a);
  const index = list.indexOf(at);
  const up = (p: Partial<Answers>) => {
    setA((x) => ({ ...x, ...p }));
    setErr("");
    onDirty();
  };
  const dirty = a.situation !== null;
  const go = (s: Step) => {
    setAt(s);
    setErr("");
    window.scrollTo({ top: 0 });
  };
  const next = () => {
    if (at === "situation" && !a.situation)
      return setErr("Elige la opción que más se parezca a tu situación.");
    if (at === "mode" && !a.mode)
      return setErr(
        "Elige una opción. Si no lo tienes claro, «Aún no lo sé» vale.",
      );
    if (
      at === "started" &&
      a.started.precision !== "unknown" &&
      !a.started.value
    )
      return setErr("Elige la fecha o pulsa «Saltar».");
    if (at === "theory" && !a.theory)
      return setErr("Elige una opción para seguir.");
    if (at === "lessons" && !a.lessons)
      return setErr("Elige una opción para seguir.");
    if (at === "lessons" && a.lessons === "count" && !a.lessonCount)
      return setErr("Escribe cuántas, aunque sea aproximado.");
    if (returnTo && steps(a).includes(returnTo)) {
      const r = returnTo;
      setReturnTo(null);
      return go(r);
    }
    go(list[index + 1]);
  };
  const back = () => (index === 0 ? onCancel(dirty) : go(list[index - 1]));
  const doing = a.situation === "done";

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-xl flex-col px-4 pb-6 pt-4 sm:pt-10">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={back}
          className="inline-flex min-h-11 items-center gap-1 rounded-sm pr-2 font-semibold focus-visible:outline focus-visible:outline-2"
        >
          <Icon name="left" />{" "}
          {index === 0 ? (firstRun ? "Salir" : "Cancelar") : "Atrás"}
        </button>
        <p
          className="text-sm font-semibold text-muted-foreground"
          aria-live="polite"
        >
          {at === "review"
            ? "Último paso"
            : a.situation
              ? `Paso ${index + 1} de ${list.length - 1}`
              : "Paso 1"}
        </p>
      </div>
      <div
        className="mt-2 h-1 overflow-hidden rounded-full bg-muted"
        aria-hidden
      >
        <div
          className="h-full rounded-full bg-foreground transition-[width]"
          style={{ width: `${((index + 1) / list.length) * 100}%` }}
        />
      </div>
      <p className="sr-only">
        Estos pasos son para crear tu recorrido; no miden tu avance hacia el
        carnet.
      </p>

      <div className="mt-8 flex-1">
        {at === "situation" && (
          <Q
            title="¿En qué punto estás?"
            why="Así te preguntamos solo lo que te sirve. Puedes cambiarlo después."
          >
            <Choice
              legend="Tu situación"
              legendHidden
              layout="cards"
              value={a.situation}
              onChange={(v) => up({ situation: v })}
              options={[
                {
                  value: "starting",
                  label: "Estoy empezando",
                  detail: "Aún no he empezado o estoy con el teórico",
                  icon: "theory",
                },
                {
                  value: "practising",
                  label: "Ya he aprobado el teórico",
                  detail: "Estoy con las prácticas o esperando el práctico",
                  icon: "car",
                },
                {
                  value: "done",
                  label: "Ya tengo el carnet",
                  detail: "Quiero guardar cómo fue y cuánto me costó",
                  icon: "flag",
                },
              ]}
            />
          </Q>
        )}
        {at === "mode" && (
          <Q
            title={
              doing ? "¿Cómo te lo sacaste?" : "¿Cómo te lo estás sacando?"
            }
            why="Si vas con autoescuela, separaremos lo de cada una por si algún día cambias."
          >
            <Choice
              legend="Cómo te lo sacas"
              legendHidden
              layout="cards"
              value={a.mode}
              onChange={(v) => up({ mode: v })}
              options={[
                { value: "school", label: "Con autoescuela" },
                {
                  value: "independent",
                  label: "Por libre",
                  detail: "Sin autoescuela, presentándote por tu cuenta",
                },
                { value: "unknown", label: "Aún no lo sé" },
              ]}
            />
          </Q>
        )}
        {at === "where" && (
          <Q
            title={
              a.mode === "school"
                ? "Tu autoescuela"
                : doing
                  ? "¿Dónde te lo sacaste?"
                  : "¿Dónde te lo estás sacando?"
            }
            why="Es opcional y solo lo ves tú. No lo usamos para adivinar tu autoescuela ni tu centro de examen."
          >
            {a.mode === "school" && (
              <Field
                label="¿Cómo se llama?"
                id="ob-school"
                optional
                hint="Un nombre para reconocerla. Si cambias de autoescuela, lo anterior se queda con esta."
              >
                <input
                  id="ob-school"
                  className={input}
                  value={a.school}
                  maxLength={120}
                  onChange={(e) => up({ school: e.target.value })}
                  placeholder="Ej.: Autoescuela del barrio"
                />
              </Field>
            )}
            <LocationPicker
              province={a.province}
              municipality={a.municipality}
              onChange={(v) => up(v)}
            />
          </Q>
        )}
        {at === "theory" && (
          <Q
            title="¿Cuándo aprobaste el teórico?"
            why="Lo guardamos como un momento de tu recorrido. Si no lo recuerdas, vale igual."
          >
            <Choice
              legend="Fecha del teórico"
              legendHidden
              layout="cards"
              value={
                a.theory === null
                  ? null
                  : a.theory === "skip"
                    ? "skip"
                    : a.theory.precision === "unknown"
                      ? "unknown"
                      : "date"
              }
              onChange={(v) =>
                up({
                  theory:
                    v === "skip"
                      ? "skip"
                      : v === "unknown"
                        ? { value: null, precision: "unknown" }
                        : { value: today.slice(0, 7), precision: "month" },
                })
              }
              options={[
                { value: "date", label: "Lo sé, más o menos" },
                {
                  value: "unknown",
                  label: "No lo recuerdo",
                  detail: "Lo guardamos sin fecha",
                },
                { value: "skip", label: "Prefiero no anotarlo ahora" },
              ]}
            />
            {a.theory &&
              a.theory !== "skip" &&
              a.theory.precision !== "unknown" && (
                <DateInput
                  legend="Fecha"
                  value={a.theory}
                  onChange={(d) => up({ theory: d })}
                  today={today}
                  quick={false}
                />
              )}
          </Q>
        )}
        {at === "lessons" && (
          <Q
            title="¿Has dado ya clases prácticas?"
            why="Con un número aproximado basta. A partir de ahora podrás anotar cada clase en dos toques."
          >
            <Choice
              legend="Clases hasta hoy"
              legendHidden
              layout="cards"
              value={a.lessons}
              onChange={(v) => up({ lessons: v })}
              options={[
                { value: "count", label: "Sí, sé cuántas más o menos" },
                {
                  value: "unknown",
                  label: "Sí, pero no sé cuántas",
                  detail: "Empezaremos a contar desde hoy",
                },
                { value: "none", label: "Todavía no" },
              ]}
            />
            {a.lessons === "count" && (
              <Field label="¿Cuántas, aproximadamente?" id="ob-count">
                <NumberField
                  id="ob-count"
                  value={a.lessonCount}
                  onChange={(n) => up({ lessonCount: n })}
                  suffix="clases"
                />
              </Field>
            )}
          </Q>
        )}
        {at === "started" && (
          <Q
            title={
              a.situation === "done"
                ? "¿Cuándo empezaste a sacártelo?"
                : "¿Cuándo empezaste?"
            }
            why="La primera fecha que recuerdes: la matrícula, el primer test o la primera clase. Con el mes basta, y si no lo sabes, sáltalo."
          >
            <DateInput
              legend="Fecha de inicio"
              value={a.started}
              onChange={(d) => up({ started: d })}
              today={today}
              quick={false}
            />
          </Q>
        )}
        {at === "obtained" && (
          <Q
            title="¿Cuándo conseguiste el carnet?"
            why="Con el mes es suficiente. Si no lo recuerdas, también puedes seguir."
          >
            <DateInput
              legend="Fecha"
              value={a.obtained}
              onChange={(d) => up({ obtained: d })}
              today={today}
              quick={false}
            />
          </Q>
        )}
        {at === "cost" && (
          <Q
            title="¿Recuerdas cuánto te costó en total?"
            why="Matrícula, tasas, clases, médico… Un total aproximado vale. Más adelante podrás confirmar si incluye todo."
          >
            <MoneyField
              label="Total aproximado"
              cents={a.cost.cents}
              unknown={a.cost.unknown}
              approx={a.cost.approx}
              onChange={(c) => up({ cost: c })}
            />
          </Q>
        )}
        {at === "practice" && (
          <Q
            title="¿Y cuántas clases prácticas diste?"
            why="Aunque no sepas cuánto duraban, el número ya es útil."
          >
            <Field label="Número de clases" id="ob-pr">
              <NumberField
                id="ob-pr"
                value={a.practice.unknown ? null : a.practice.count}
                min={0}
                max={10000}
                onChange={(n) => up({ practice: { ...a.practice, count: n } })}
                suffix="clases"
              />
            </Field>
            <div className="flex flex-wrap gap-x-6">
              {!a.practice.unknown && (
                <Check
                  label="Es aproximado"
                  checked={a.practice.approx}
                  onChange={(v) =>
                    up({ practice: { ...a.practice, approx: v } })
                  }
                />
              )}
              <Check
                label="No lo sé"
                checked={a.practice.unknown}
                onChange={(v) =>
                  up({ practice: { ...a.practice, unknown: v } })
                }
              />
            </div>
          </Q>
        )}
        {at === "review" && (
          <Q
            title="Revisa antes de crear tu recorrido"
            why="Solo guardaremos lo que ves aquí. No añadimos fechas, gastos ni clases que no nos hayas dicho."
          >
            <dl className="divide-y divide-border rounded-card border border-border bg-surface">
              {[
                {
                  k: "situation" as Step,
                  t: "Dónde estás",
                  v:
                    a.situation === "done"
                      ? "Ya tengo el carnet"
                      : a.situation === "practising"
                        ? "Teórico aprobado, con prácticas"
                        : "Empezando",
                },
                {
                  k: "mode" as Step,
                  t: "Cómo te lo sacas",
                  v:
                    a.mode === "school"
                      ? "Con autoescuela"
                      : a.mode === "independent"
                        ? "Por libre"
                        : "Aún no lo sé",
                },
                ...(a.mode === "school"
                  ? [
                      {
                        k: "where" as Step,
                        t: "Autoescuela",
                        v: a.school.trim() || "Sin nombre",
                      },
                    ]
                  : []),
                {
                  k: "where" as Step,
                  t: "Lugar",
                  v:
                    [a.municipality, a.province].filter(Boolean).join(", ") ||
                    "Sin indicar",
                },
                {
                  k: "started" as Step,
                  t: "Empezaste",
                  v:
                    a.started.precision === "unknown"
                      ? "No lo has dicho"
                      : fmtDate(a.started, today, true),
                },
                ...(a.situation === "practising"
                  ? [
                      {
                        k: "theory" as Step,
                        t: "Teórico aprobado",
                        v:
                          a.theory === "skip" || !a.theory
                            ? "No se anotará"
                            : fmtDate(a.theory, today, true) === "Sin fecha"
                              ? "Sí, sin fecha"
                              : `Sí, ${fmtDate(a.theory, today, true)}`,
                      },
                      {
                        k: "lessons" as Step,
                        t: "Clases hasta hoy",
                        v:
                          a.lessons === "count" && a.lessonCount
                            ? `≈ ${plural(a.lessonCount, "clase", "clases")}, sin fecha ni duración`
                            : a.lessons === "unknown"
                              ? "No se anotarán"
                              : "Ninguna",
                      },
                    ]
                  : []),
                ...(a.situation === "done"
                  ? [
                      {
                        k: "obtained" as Step,
                        t: "Carnet conseguido",
                        v: fmtDate(a.obtained, today, true),
                      },
                      {
                        k: "cost" as Step,
                        t: "Coste total",
                        v:
                          a.cost.unknown || a.cost.cents === null
                            ? "No lo sé"
                            : `${a.cost.approx ? "≈ " : ""}${money(a.cost.cents)}`,
                      },
                      {
                        k: "practice" as Step,
                        t: "Clases prácticas",
                        v:
                          a.practice.unknown || a.practice.count === null
                            ? "No lo sé"
                            : `${a.practice.approx ? "≈ " : ""}${plural(a.practice.count, "clase", "clases")}`,
                      },
                    ]
                  : []),
              ].map((r) => (
                <div key={r.t} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <dt className="text-sm text-muted-foreground">{r.t}</dt>
                    <dd className="font-semibold">{r.v}</dd>
                  </div>
                  <button
                    type="button"
                    className="min-h-11 shrink-0 px-2 font-semibold underline decoration-primary decoration-2 underline-offset-4"
                    onClick={() => {
                      setReturnTo("review");
                      go(r.k);
                    }}
                  >
                    Cambiar<span className="sr-only"> {r.t.toLowerCase()}</span>
                  </button>
                </div>
              ))}
            </dl>
            {error && (
              <p
                role="alert"
                className="rounded-control bg-danger-soft px-4 py-3 font-semibold text-danger"
              >
                {error}
              </p>
            )}
          </Q>
        )}
        {err && (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 font-semibold text-danger"
          >
            <Icon name="alert" className="mt-0.5" />
            {err}
          </p>
        )}
      </div>

      <div className="sticky bottom-0 -mx-4 mt-8 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
        {at === "review" ? (
          <button
            type="button"
            className={`${btnPrimaryLg} w-full`}
            disabled={saving}
            onClick={() => onCreate(buildJourney(a, () => crypto.randomUUID()))}
          >
            {saving ? "Creando…" : "Crear mi recorrido"}
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              type="button"
              className={`${btnPrimaryLg} flex-1`}
              onClick={next}
            >
              {returnTo ? "Guardar y volver" : "Continuar"}
            </button>
            {(at === "where" ||
              at === "started" ||
              at === "cost" ||
              at === "practice" ||
              at === "obtained") && (
              <button
                type="button"
                className={btn({ variant: "ghost", size: "lg" })}
                onClick={() => {
                  if (at === "where")
                    up({ province: null, municipality: null, school: "" });
                  if (at === "started") up({ started: initial.started });
                  if (at === "cost")
                    up({ cost: { ...initial.cost, unknown: true } });
                  if (at === "practice")
                    up({ practice: { ...initial.practice, unknown: true } });
                  go(list[index + 1]);
                }}
              >
                Saltar
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
