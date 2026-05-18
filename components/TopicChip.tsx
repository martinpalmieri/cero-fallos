type TopicChipProps = {
  label: string;
  count: number;
};

export function TopicChip({ label, count }: TopicChipProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
        {count}
      </span>
    </div>
  );
}
