type MistakesSummaryProps = {
  pendingCount: number;
  topicCount: number;
  resolvedCount: number;
  repeatedCount?: number;
};

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-card border border-border bg-surface p-4 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="font-heading text-2xl font-semibold text-foreground">
        {value}
      </p>
    </div>
  );
}

export function MistakesSummary({
  pendingCount,
  topicCount,
  resolvedCount,
  repeatedCount,
}: MistakesSummaryProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard label="Fallos pendientes" value={pendingCount} />
        <SummaryCard label="Temas afectados" value={topicCount} />
        <SummaryCard label="Corregidas" value={resolvedCount} />
      </div>
      {typeof repeatedCount === "number" && repeatedCount > 0 ? (
        <p className="text-sm text-muted-foreground">
          Fallos repetidos: {repeatedCount}
        </p>
      ) : null}
    </div>
  );
}
