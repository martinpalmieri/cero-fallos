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
      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
        {count}
      </span>
    </>
  );

  const baseClass =
    "flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3";

  if (href) {
    return (
      <Link
        href={href}
        className={`${baseClass} transition-colors hover:border-foreground/30`}
      >
        {content}
      </Link>
    );
  }

  return <div className={baseClass}>{content}</div>;
}
