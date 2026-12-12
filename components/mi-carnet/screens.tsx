"use client";
import type { ReactNode } from "react";
import type { EntryKind, Journey, JourneyEntry } from "@/lib/mi-carnet/schema";
import { calculateJourney } from "@/lib/mi-carnet/calculations";
import { Icon } from "./icons";
import { Pill, btn, linkBtn } from "./ui";
import {
  categories,
  categoryLabels,
  fmtDate,
  hours,
  money,
  monthHeading,
  plural,
  type Category,
} from "@/lib/mi-carnet/format";
import {
  headline,
  isPast,
  items,
  nextStep,
  packs,
  practiceView,
  spendView,
  stages,
  type Item,
  type Next,
} from "@/lib/mi-carnet/overview";

export type Open = (
  kind: EntryKind,
  opts?: { entry?: JourneyEntry; preset?: string },
) => void;
export type Nav = (
  tab: Tab,
  extra?: { category?: Category; filter?: Filter },
) => void;
export type Tab = "resumen" | "gastos" | "practicas" | "historial";
export type Filter = "all" | "payments" | "lessons" | "exams" | "other";

const iconBox =
  "grid h-10 w-10 shrink-0 place-items-center rounded-full bg-muted";

export function ItemRow({
  item,
  onOpen,
}: {
  item: Item;
  onOpen: (i: Item) => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="flex min-h-16 w-full items-center gap-3 rounded-control px-2 py-2.5 text-left hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
      >
        <span
          className={`${iconBox} ${item.pill?.tone === "green" ? "bg-success-soft text-success" : item.pill?.tone === "red" ? "bg-danger-soft text-danger" : ""}`}
        >
          <Icon name={item.icon} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{item.title}</span>
          <span className="block truncate text-sm text-muted-foreground">
            {item.sub}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {item.amount && (
            <span
              className={`stat-number whitespace-nowrap font-semibold ${item.amount.tone === "muted" ? "text-muted-foreground" : item.amount.tone === "green" ? "text-success" : ""}`}
            >
              {item.amount.text}
            </span>
          )}
          {item.pill && <Pill {...item.pill} />}
        </span>
      </button>
    </li>
  );
}

function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-2 flex items-end justify-between gap-3">
      <h2 className="text-lg font-bold">{children}</h2>
      {action}
    </div>
  );
}

function Big({
  value,
  approx,
  empty,
}: {
  value: string | null;
  approx: boolean;
  empty: string;
}) {
  if (value === null)
    return (
      <p className="mt-1 text-xl font-bold text-muted-foreground">{empty}</p>
    );
  const [main, cents] = value.split(",");
  return (
    <p className="stat-number mt-1 whitespace-nowrap text-[clamp(2.25rem,9vw,3rem)] font-extrabold leading-none tracking-tight">
      {approx && (
        <span
          className="mr-1 align-top text-[0.6em] font-bold text-muted-foreground"
          aria-label="aproximadamente"
        >
          ≈
        </span>
      )}
      {main}
      {cents && <span className="text-[0.5em] font-bold">,{cents}</span>}
    </p>
  );
}

/* ───────────── Resumen ───────────── */
export function Resumen({
  j,
  today,
  open,
  nav,
  openItem,
  act,
}: {
  j: Journey;
  today: string;
  open: Open;
  nav: Nav;
  openItem: (i: Item) => void;
  act: (n: Next) => void;
}) {
  const totals = calculateJourney(j, today);
  const h = headline(j, today);
  const st = stages(j, today);
  const next = nextStep(j, today);
  const spend = spendView(j, totals);
  const pr = practiceView(j, totals);
  const all = items(j, today);
  const upcoming = all.filter((i) => i.future).reverse();
  const recent = all.filter((i) => !i.future && i.key).slice(0, 4);
  const pending = j.exams.find((e) => e.status === "scheduled");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-12 lg:gap-x-10">
      {/* Where am I */}
      <section aria-labelledby="where" className="pt-1 lg:col-span-7">
        <p className="text-sm font-semibold text-muted-foreground">
          Tu recorrido
        </p>
        <h2
          id="where"
          className="mt-1 text-[1.65rem] font-bold leading-tight tracking-tight sm:text-3xl"
        >
          {h.title}
        </h2>
        {h.detail && <p className="mt-1 text-muted-foreground">{h.detail}</p>}
        {pending &&
          j.status === "active" &&
          isPast(pending.scheduled, today) && (
            <button
              type="button"
              className={`${btn()} mt-4`}
              onClick={() =>
                open("exams", { entry: pending, preset: "outcome" })
              }
            >
              Anotar resultado
            </button>
          )}
        <ol className="mt-5 grid gap-0 sm:grid-cols-4 sm:gap-3">
          {st.map((s, i) => (
            <li
              key={s.key}
              className="relative flex gap-3 pb-4 last:pb-0 sm:flex-col sm:gap-2 sm:pb-0"
            >
              {i < st.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute left-[17px] top-9 h-[calc(100%-2.25rem)] w-0.5 sm:left-9 sm:top-[17px] sm:h-0.5 sm:w-[calc(100%-1.5rem)] ${s.state === "done" ? "bg-success" : "bg-border"}`}
                />
              )}
              <span
                className={`relative z-[1] grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 ${s.state === "done" ? "border-success bg-success text-white" : s.state === "current" ? "border-foreground bg-foreground text-background" : "border-border-strong bg-surface"}`}
              >
                {s.state === "done" ? (
                  <Icon name="check" className="h-4 w-4" />
                ) : s.state === "current" ? (
                  <Icon
                    name={s.key === "exam" ? "exam" : "car"}
                    className="h-4 w-4"
                  />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-border-strong" />
                )}
              </span>
              <span className="min-w-0 pt-1 sm:pt-0">
                <span
                  className={`block font-semibold leading-tight ${s.state === "todo" ? "text-muted-foreground" : ""}`}
                >
                  {s.label}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {s.detail}
                </span>
                {s.action &&
                  j.status === "active" &&
                  !(
                    next &&
                    "kind" in next.target &&
                    next.target.preset === s.action.preset
                  ) && (
                    <button
                      type="button"
                      className={`${linkBtn} mt-1 text-sm`}
                      onClick={() =>
                        open("exams", { preset: s.action!.preset })
                      }
                    >
                      {s.action.label}
                    </button>
                  )}
                <span className="sr-only">
                  {s.state === "done"
                    ? "Hecho"
                    : s.state === "current"
                      ? "En curso"
                      : "Pendiente"}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* What next */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:content-start">
        {next && (
          <section
            aria-labelledby="next"
            className="rounded-card bg-muted px-5 py-4"
          >
            <p className="text-sm font-semibold text-muted-foreground">
              Siguiente paso
            </p>
            <h2 id="next" className="mt-0.5 text-lg font-bold leading-snug">
              {next.title}
            </h2>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              {next.body}
            </p>
            <button
              type="button"
              onClick={() => act(next)}
              className={`${linkBtn} mt-2`}
            >
              {next.action} <Icon name="right" className="h-4 w-4" />
            </button>
          </section>
        )}
        {/* Totals */}
        <section
          aria-label="Totales"
          className="grid grid-cols-2 divide-x divide-border border-y border-border"
        >
          <button
            type="button"
            onClick={() => nav("gastos")}
            className="flex flex-col py-4 pr-4 text-left hover:bg-muted/60 focus-visible:outline focus-visible:outline-2"
          >
            <span className="text-sm font-semibold text-muted-foreground">
              {spend.label}
            </span>
            <Big
              value={spend.value}
              approx={spend.approx}
              empty="Sin gastos anotados"
            />
            <span className="mt-2 flex-1 text-sm leading-snug text-muted-foreground">
              {spend.notes[0]}
            </span>
            <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold">
              Ver gastos <Icon name="right" className="h-4 w-4" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => nav("practicas")}
            className="flex flex-col py-4 pl-4 text-left hover:bg-muted/60 focus-visible:outline focus-visible:outline-2"
          >
            <span className="text-sm font-semibold text-muted-foreground">
              Clases prácticas
            </span>
            <Big
              value={pr.value}
              approx={pr.approx}
              empty="Sin clases anotadas"
            />
            <span className="mt-2 flex-1 text-sm leading-snug text-muted-foreground">
              {pr.notes[0]}
            </span>
            <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold">
              Ver clases <Icon name="right" className="h-4 w-4" />
            </span>
          </button>
        </section>
        {/* Quick actions: the most common things to note, one tap away */}
        {j.status === "active" && (
          <section aria-label="Anotar rápido">
            <p className="mb-2 text-sm font-semibold text-muted-foreground">
              Anotar
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["lessons", "car", "Clase"],
                  ["payments", "wallet", "Gasto"],
                  ["exams", "exam", "Examen"],
                ] as const
              ).map(([k, ic, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => open(k)}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-border-strong bg-surface px-3 text-[15px] font-semibold hover:border-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <Icon name={ic} className="h-[18px] w-[18px]" /> {l}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Recent */}
      <section
        aria-labelledby="recent"
        className="lg:col-span-7 lg:col-start-1"
      >
        <div className="px-2">
          <SectionTitle
            action={
              all.length > 0 && (
                <button
                  type="button"
                  className={linkBtn}
                  onClick={() => nav("historial")}
                >
                  Ver todo
                </button>
              )
            }
          >
            <span id="recent">Lo último</span>
          </SectionTitle>
        </div>
        {upcoming.length > 0 && (
          <>
            <p className="px-2 pt-1 text-sm font-semibold text-muted-foreground">
              Próximamente
            </p>
            <ul className="divide-y divide-border">
              {upcoming.map((i) => (
                <ItemRow key={i.entry.id} item={i} onOpen={openItem} />
              ))}
            </ul>
          </>
        )}
        {recent.length ? (
          <ul className="divide-y divide-border">
            {recent.map((i) => (
              <ItemRow key={i.entry.id} item={i} onOpen={openItem} />
            ))}
          </ul>
        ) : all.length ? (
          <ul className="divide-y divide-border">
            {all.slice(0, 4).map((i) => (
              <ItemRow key={i.entry.id} item={i} onOpen={openItem} />
            ))}
          </ul>
        ) : (
          <div className="px-2 pb-3 pt-1">
            <p className="text-muted-foreground">
              Aquí verás lo que vayas anotando, del más reciente al más antiguo.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

/* ───────────── Gastos ───────────── */
export function Gastos({
  j,
  today,
  openItem,
  category,
  nav,
  review,
  open,
}: {
  j: Journey;
  today: string;
  openItem: (i: Item) => void;
  category?: Category;
  nav: Nav;
  review: () => void;
  open: Open;
}) {
  const totals = calculateJourney(j, today);
  const spend = spendView(j, totals);
  const all = items(j, today).filter((i) => i.kind === "payments");
  const paid = j.payments.filter((p) => p.kind === "paid");
  const byCat = categories
    .map((c) => {
      const ps = paid.filter((p) => p.category === c);
      const net = ps.reduce(
        (s, p) =>
          s + (p.amount_cents ?? 0) * (p.direction === "refund" ? -1 : 1),
        0,
      );
      return {
        c,
        ps,
        net,
        unknown: ps.some((p) => p.amount_cents === null),
        approx: ps.some((p) => p.precision === "estimated"),
      };
    })
    .filter((x) => x.ps.length);
  const max = Math.max(1, ...byCat.map((x) => x.net));
  const empty = categories.filter((c) => !byCat.some((x) => x.c === c));
  const quotes = all.filter(
    (i) => (i.entry as { kind?: string }).kind === "quote",
  );
  const summaries = items(j, today).filter(
    (i) => i.kind === "summaries" && i.group === "payments",
  );
  const perHour = packs(j).filter((p) => p.perHour !== null);

  if (category) {
    const list = all.filter(
      (i) =>
        (i.entry as { category?: string }).category === category &&
        !quotes.includes(i),
    );
    const x = byCat.find((b) => b.c === category);
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <button type="button" className={linkBtn} onClick={() => nav("gastos")}>
          <Icon name="left" className="h-4 w-4" /> Todos los gastos
        </button>
        <section className="px-2">
          <div className="flex items-center gap-3">
            <span className={iconBox}>
              <Icon name={category} />
            </span>
            <h2 className="text-xl font-bold">{categoryLabels[category]}</h2>
          </div>
          <Big
            value={x ? money(x.net) : null}
            approx={!!x?.approx}
            empty="Sin gastos"
          />
          <p className="mt-2 text-sm text-muted-foreground">
            {x ? plural(x.ps.length, "movimiento", "movimientos") : ""}
            {x?.unknown ? " · alguno sin importe" : ""}
          </p>
        </section>
        <ul className="divide-y divide-border">
          {list.map((i) => (
            <ItemRow key={i.entry.id} item={i} onOpen={openItem} />
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-flow-dense lg:grid-cols-12 lg:gap-6">
      <section className="px-2 lg:col-span-5 lg:self-start">
        <p className="text-sm font-semibold text-muted-foreground">
          {spend.label}
        </p>
        <Big
          value={spend.value}
          approx={spend.approx}
          empty="Sin gastos anotados"
        />
        <ul className="mt-3 space-y-1 text-sm">
          {spend.notes.map((n) => (
            <li key={n} className="flex gap-2">
              <span
                aria-hidden
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-border-strong"
              />
              {n}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">
          Pagos menos devoluciones. Los presupuestos no suman.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className={btn()}
            onClick={() => open("payments")}
          >
            <Icon name="plus" className="h-4 w-4" /> Añadir gasto
          </button>
          <button
            type="button"
            className={btn({ variant: "secondary" })}
            onClick={review}
          >
            ¿Están todos?
          </button>
        </div>
      </section>
      <div className="space-y-8 lg:col-span-7">
        {byCat.length > 0 && (
          <section>
            <div className="px-2">
              <SectionTitle>En qué te lo has gastado</SectionTitle>
            </div>
            <ul>
              {byCat
                .sort((a, b) => b.net - a.net)
                .map((x) => (
                  <li key={x.c}>
                    <button
                      type="button"
                      onClick={() => nav("gastos", { category: x.c })}
                      className="flex min-h-16 w-full items-center gap-3 rounded-control px-2 py-2 text-left hover:bg-muted focus-visible:outline focus-visible:outline-2"
                    >
                      <span className={iconBox}>
                        <Icon name={x.c} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between gap-3">
                          <span className="truncate font-semibold">
                            {categoryLabels[x.c]}
                          </span>
                          <span className="stat-number whitespace-nowrap font-semibold">
                            {x.approx ? "≈ " : ""}
                            {money(x.net)}
                          </span>
                        </span>
                        <span
                          className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted"
                          aria-hidden
                        >
                          <span
                            className="block h-full rounded-full bg-foreground"
                            style={{
                              width: `${Math.max(2, (x.net / max) * 100)}%`,
                            }}
                          />
                        </span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {plural(x.ps.length, "pago", "pagos")}
                          {x.unknown ? " · alguno sin importe" : ""}
                        </span>
                      </span>
                      <Icon
                        name="right"
                        className="h-4 w-4 text-muted-foreground"
                      />
                    </button>
                  </li>
                ))}
            </ul>
            {empty.length > 0 && (
              <p className="px-2 pb-1 pt-2 text-sm text-muted-foreground">
                Sin gastos en:{" "}
                {empty.map((c) => categoryLabels[c].toLowerCase()).join(", ")}.
              </p>
            )}
          </section>
        )}
        {summaries.length > 0 && (
          <section>
            <div className="px-2">
              <SectionTitle>Totales sin detalle</SectionTitle>
            </div>
            <ul className="divide-y divide-border">
              {summaries.map((i) => (
                <ItemRow key={i.entry.id} item={i} onOpen={openItem} />
              ))}
            </ul>
          </section>
        )}
        {perHour.length > 0 && (
          <section className="px-2">
            <SectionTitle>Precio por hora de tus clases</SectionTitle>
            <ul className="space-y-1">
              {perHour.map((p) => (
                <li key={p.payment.id} className="flex justify-between gap-3">
                  <span>
                    {categoryLabels[p.payment.category]} ·{" "}
                    {fmtDate(p.payment.date, today)}
                  </span>
                  <span className="stat-number font-semibold">
                    {money(p.perHour!)}/h
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-muted-foreground">
              Solo con el precio de ese pago y sus minutos comprados. No
              repartimos el resto de gastos.
            </p>
          </section>
        )}
        {quotes.length > 0 && (
          <section>
            <div className="px-2">
              <SectionTitle>Presupuestos</SectionTitle>
              <p className="-mt-1 mb-1 text-sm text-muted-foreground">
                Precios que te han dado. No suman hasta que los pagues.
              </p>
            </div>
            <ul className="divide-y divide-border">
              {quotes.map((i) => (
                <ItemRow key={i.entry.id} item={i} onOpen={openItem} />
              ))}
            </ul>
          </section>
        )}
        {!byCat.length && !summaries.length && (
          <section className="py-6 text-center">
            <span className={`${iconBox} mx-auto`}>
              <Icon name="wallet" />
            </span>
            <h2 className="mt-3 text-lg font-bold">Aún no hay gastos</h2>
            <p className="mx-auto mt-1 max-w-sm text-muted-foreground">
              Anota la matrícula, las tasas o cualquier pago cuando lo tengas a
              mano. Si no sabes el importe exacto, puedes marcarlo como
              aproximado.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

/* ───────────── Prácticas ───────────── */
export function Practicas({
  j,
  today,
  openItem,
  open,
}: {
  j: Journey;
  today: string;
  openItem: (i: Item) => void;
  open: Open;
}) {
  const totals = calculateJourney(j, today);
  const pr = practiceView(j, totals);
  const all = items(j, today);
  const lessons = all.filter(
    (i) =>
      i.kind === "lessons" || (i.kind === "summaries" && i.group === "lessons"),
  );
  const exams = all.filter((i) => i.kind === "exams");
  const waits = all.filter((i) => i.kind === "waits");
  const pk = packs(j).filter((p) => p.payment.purchased_minutes);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-flow-dense lg:grid-cols-12 lg:gap-6">
      <div className="space-y-6 lg:col-span-5">
        <section className="px-2">
          <p className="text-sm font-semibold text-muted-foreground">
            Clases prácticas
          </p>
          <Big
            value={pr.value}
            approx={pr.approx}
            empty="Sin clases anotadas"
          />
          <ul className="mt-3 space-y-1 text-sm">
            {pr.notes.map((n) => (
              <li key={n} className="flex gap-2">
                <span
                  aria-hidden
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-border-strong"
                />
                {n}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={`${btn()} mt-4`}
            onClick={() => open("lessons")}
          >
            <Icon name="plus" className="h-4 w-4" /> Añadir clase
          </button>
        </section>
        {pk.map((p) => (
          <section
            key={p.payment.id}
            className="border-t border-border px-2 pt-5"
          >
            <p className="text-sm font-semibold text-muted-foreground">
              {categoryLabels[p.payment.category]} ·{" "}
              {fmtDate(p.payment.date, today)}
            </p>
            <p className="mt-1 text-lg font-bold">{packLine(j, p)}</p>
            {p.used !== null && (
              <>
                <div
                  className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
                  role="img"
                  aria-label={`Usados ${p.used} de ${p.payment.purchased_minutes} minutos`}
                >
                  <div
                    className="h-full rounded-full bg-foreground"
                    style={{
                      width: `${Math.min(100, (p.used / p.payment.purchased_minutes!) * 100)}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {hours(p.used)} usadas de{" "}
                  {hours(p.payment.purchased_minutes!)} ·{" "}
                  {plural(p.lessons, "clase descontada", "clases descontadas")}
                </p>
              </>
            )}
          </section>
        ))}
      </div>
      <div className="space-y-8 lg:col-span-7">
        <section>
          <div className="px-2">
            <SectionTitle
              action={
                (exams.length > 0 || waits.length > 0) && (
                  <button
                    type="button"
                    className={linkBtn}
                    onClick={() => open("exams")}
                  >
                    Añadir examen
                  </button>
                )
              }
            >
              Exámenes
            </SectionTitle>
          </div>
          {exams.length > 0 || waits.length > 0 ? (
            <ul className="divide-y divide-border">
              {[...waits, ...exams].map((i) => (
                <ItemRow key={i.entry.id} item={i} onOpen={openItem} />
              ))}
            </ul>
          ) : (
            <div className="px-2">
              <p className="text-muted-foreground">
                El teórico suele ir antes que las clases. Si ya tienes fecha, o
                ya lo has hecho, anótalo aquí.
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                <button
                  type="button"
                  className={linkBtn}
                  onClick={() => open("exams", { preset: "theory" })}
                >
                  Anotar examen teórico
                </button>
                <button
                  type="button"
                  className={linkBtn}
                  onClick={() => open("exams", { preset: "practical" })}
                >
                  Anotar examen práctico
                </button>
              </div>
            </div>
          )}
        </section>
        <section>
          <div className="px-2">
            <SectionTitle>Tus clases</SectionTitle>
          </div>
          {lessons.length ? (
            <ul className="divide-y divide-border">
              {lessons.map((i) => (
                <ItemRow key={i.entry.id} item={i} onOpen={openItem} />
              ))}
            </ul>
          ) : (
            <p className="px-2 pb-3 text-muted-foreground">
              Cuando des tu primera clase, anótala aquí. Solo hace falta la
              fecha; la duración es opcional.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function packLine(j: Journey, p: ReturnType<typeof packs>[number]): string {
  if (p.remaining === null)
    return `${plural(p.lessons, "clase usada", "clases usadas")}`;
  if (!p.remaining) return "Sin tiempo disponible";
  const per = j.lessons.find(
    (l) => l.payment_id === p.payment.id,
  )?.minutes_per_lesson;
  const n = per ? Math.floor(p.remaining / per) : 0;
  return n
    ? `Te quedan ${plural(n, "clase", "clases")} (${hours(p.remaining)})`
    : `Te quedan ${hours(p.remaining)}`;
}

/* ───────────── Historial ───────────── */
export function Historial({
  j,
  today,
  openItem,
  filter,
  setFilter,
}: {
  j: Journey;
  today: string;
  openItem: (i: Item) => void;
  filter: Filter;
  setFilter: (f: Filter) => void;
}) {
  const all = items(j, today).filter(
    (i) => filter === "all" || i.group === filter,
  );
  const upcoming = all.filter((i) => i.future);
  const past = all.filter((i) => !i.future && i.key);
  const undated = all.filter((i) => !i.key);
  const groups = new Map<string, Item[]>();
  for (const i of past) {
    const m = i.key!.slice(0, 7);
    groups.set(m, [...(groups.get(m) ?? []), i]);
  }
  const chips: Array<[Filter, string]> = [
    ["all", "Todo"],
    ["payments", "Gastos"],
    ["lessons", "Clases"],
    ["exams", "Exámenes"],
    ["other", "Otros"],
  ];
  return (
    <div className="mx-auto max-w-3xl">
      <div
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3"
        role="group"
        aria-label="Filtrar historial"
      >
        {chips.map(([f, l]) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-[15px] focus-visible:outline focus-visible:outline-2 ${filter === f ? "border-foreground bg-foreground font-semibold text-background" : "border-border-strong bg-surface"}`}
          >
            {l}
          </button>
        ))}
      </div>
      {!all.length && (
        <p className="px-1 py-6 text-muted-foreground">
          Nada por aquí todavía.
        </p>
      )}
      {upcoming.length > 0 && (
        <Group title="Próximamente" list={upcoming} openItem={openItem} />
      )}
      {[...groups.entries()].map(([m, list]) => (
        <Group
          key={m}
          title={monthHeading(m)}
          list={list}
          openItem={openItem}
        />
      ))}
      {undated.length > 0 && (
        <Group
          title="Sin fecha"
          note="Totales y cosas que anotaste sin fecha."
          list={undated}
          openItem={openItem}
        />
      )}
    </div>
  );
}
function Group({
  title,
  list,
  openItem,
  note,
}: {
  title: string;
  list: Item[];
  openItem: (i: Item) => void;
  note?: string;
}) {
  return (
    <section className="mb-5">
      <h2 className="sticky top-[7.5rem] z-[1] bg-background/95 px-1 py-2 text-sm font-bold text-muted-foreground backdrop-blur sm:top-32">
        {title}
      </h2>
      {note && (
        <p className="px-1 pb-1 text-sm text-muted-foreground">{note}</p>
      )}
      <ul className="divide-y divide-border">
        {list.map((i) => (
          <ItemRow key={i.entry.id} item={i} onOpen={openItem} />
        ))}
      </ul>
    </section>
  );
}
