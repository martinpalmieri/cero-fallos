export function GuideExamFacts() {
  const facts = [
    { value: "30", label: "preguntas" },
    { value: "30", label: "minutos" },
    { value: "máx. 3", label: "fallos" },
  ] as const;

  return (
    <aside
      className="rounded-card border border-border bg-accent-soft p-6"
      aria-label="Datos del examen teórico"
    >
      <p className="font-heading text-sm font-bold uppercase tracking-[0.08em] text-muted-foreground">
        Examen teórico permiso B
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {facts.map((fact) => (
          <li
            key={fact.label}
            className="flex flex-col gap-0.5 rounded-xl border border-border bg-surface px-4 py-3"
          >
            <span className="stat-number font-heading text-2xl font-extrabold tabular-nums tracking-tight text-foreground">
              {fact.value}
            </span>
            <span className="text-sm text-muted-foreground">{fact.label}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
