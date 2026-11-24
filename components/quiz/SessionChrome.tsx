import type { ReactNode } from "react";
import { pageContainerClass } from "@/lib/ui/layout";

/** Narrow focused column for practice / exam / mistakes review. */
export const quizColumnClass =
  "mx-auto w-full max-w-[52rem] px-4 py-5 sm:px-6 sm:py-8 lg:px-8";

export const quizPageShellClass = "flex flex-1 flex-col";

type SessionChromeProps = {
  modeLabel: string;
  title: ReactNode;
  meta?: ReactNode;
  progress?: ReactNode;
  trailing?: ReactNode;
  children?: ReactNode;
};

/**
 * Compact session header: mode name, question count, optional progress / timer.
 * Not a dashboard.
 */
export function SessionChrome({
  modeLabel,
  title,
  meta,
  progress,
  trailing,
  children,
}: SessionChromeProps) {
  return (
    <header className="flex flex-col gap-3 border-b border-border pb-4 sm:gap-4 sm:pb-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
            <span aria-hidden className="h-1 w-5 shrink-0 rounded-full bg-primary" />
            {modeLabel}
          </p>
          <p className="font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            {title}
          </p>
          {meta ? (
            <p className="text-sm text-muted-foreground">{meta}</p>
          ) : null}
        </div>
        {trailing}
      </div>
      {progress}
      {children}
    </header>
  );
}

type SessionProgressBarProps = {
  value: number;
  max: number;
  label?: string;
};

export function SessionProgressBar({
  value,
  max,
  label,
}: SessionProgressBarProps) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <span className="sr-only">{label}</span>
      ) : null}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-border"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={label}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/** Full-width page wrapper that still keeps the quiz column readable. */
export function QuizPage({ children }: { children: ReactNode }) {
  return (
    <main className={quizPageShellClass}>
      <div className={`${quizColumnClass} flex flex-col gap-5 pb-14 sm:gap-6`}>
        {children}
      </div>
    </main>
  );
}

export function WideQuizPage({ children }: { children: ReactNode }) {
  return (
    <main className={quizPageShellClass}>
      <div
        className={`${pageContainerClass} flex flex-col gap-6 py-6 pb-14 sm:py-10`}
      >
        {children}
      </div>
    </main>
  );
}
