type StatCardProps = {
  label: string;
  value: number;
};

export function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="flex flex-col gap-1 rounded-card border border-border bg-surface px-4 py-3 shadow-card">
      <span className="font-heading text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
        {label}
      </span>
      <span className="stat-number text-2xl font-extrabold tabular-nums tracking-tight text-foreground">
        {value}
      </span>
    </div>
  );
}
