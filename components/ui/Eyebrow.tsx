import type { ReactNode } from "react";

type EyebrowProps = {
  children: ReactNode;
  className?: string;
};

/** Small uppercase label with a lane-marking accent, used above headings. */
export function Eyebrow({ children, className = "" }: EyebrowProps) {
  return (
    <p
      className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground ${className}`.trim()}
    >
      <span aria-hidden className="h-1 w-5 shrink-0 rounded-full bg-primary" />
      {children}
    </p>
  );
}
