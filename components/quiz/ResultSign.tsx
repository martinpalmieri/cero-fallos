import type { ReactNode } from "react";

type ResultSignProps = {
  /** Large number shown inside the sign, e.g. 2 */
  fallos: number;
  /** Status word under the number */
  status: string;
  tone?: "pass" | "fail" | "neutral";
  children?: ReactNode;
};

/**
 * Road-sign style result motif: large "N FALLOS" with brand yellow.
 * Memorable without becoming a celebration graphic.
 */
export function ResultSign({
  fallos,
  status,
  tone = "neutral",
  children,
}: ResultSignProps) {
  const fallosLabel = fallos === 1 ? "FALLO" : "FALLOS";
  const borderClass =
    tone === "pass"
      ? "border-foreground bg-primary"
      : tone === "fail"
        ? "border-foreground bg-surface"
        : "border-foreground bg-primary-soft";

  return (
    <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
      <div
        className={`relative flex min-w-[9.5rem] flex-col items-center justify-center rounded-card border-[3px] px-6 py-5 text-center shadow-raised ${borderClass}`}
        aria-hidden
      >
        <span className="stat-number font-heading text-5xl font-extrabold leading-none tracking-tight text-foreground sm:text-6xl">
          {fallos}
        </span>
        <span className="mt-1 font-heading text-sm font-extrabold tracking-[0.14em] text-foreground">
          {fallosLabel}
        </span>
        <span
          aria-hidden
          className="road-stripes absolute inset-x-3 bottom-2 h-1.5 rounded-sm"
        />
      </div>

      <div className="flex flex-col gap-2">
        <p className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {status}
        </p>
        {children}
      </div>
    </div>
  );
}
