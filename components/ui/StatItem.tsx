import type { ReactNode } from "react";

type StatItemProps = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  className?: string;
};

/**
 * One metric inside a `<dl>`. The value is shown above the label, but the DOM
 * keeps `dt` first so screen readers announce "label: value".
 */
export function StatItem({ label, value, hint, className = "" }: StatItemProps) {
  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`.trim()}>
      <dt className="text-sm font-medium leading-snug text-muted-foreground">
        {label}
      </dt>
      <dd className="stat-number order-first font-heading text-2xl font-extrabold leading-none tracking-tight text-foreground sm:text-3xl">
        {value}
      </dd>
      {hint ? (
        <dd className="text-xs leading-relaxed text-muted-foreground">{hint}</dd>
      ) : null}
    </div>
  );
}
