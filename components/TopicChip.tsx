import Link from "next/link";

type TopicChipProps = {
  label: string;
  count: number;
  href?: string;
};

export function TopicChip({ label, count, href }: TopicChipProps) {
  const content = (
    <>
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span className="font-heading rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold tabular-nums text-muted-foreground">
        {count}
      </span>
    </>
  );

  const baseClass =
    "flex items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 shadow-soft transition-colors hover:border-border-strong hover:bg-muted/60";

  if (href) {
    return (
      <Link href={href} className={baseClass}>
        {content}
      </Link>
    );
  }

  return <div className={baseClass}>{content}</div>;
}
