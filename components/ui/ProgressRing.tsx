type ProgressRingProps = {
  /** 0–100. Values outside the range are clamped. */
  value: number;
  className?: string;
};

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Decorative ring; always pair it with a visible text value. */
export function ProgressRing({ value, className = "h-20 w-20" }: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const offset = CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <svg
      viewBox="0 0 100 100"
      className={`shrink-0 -rotate-90 ${className}`}
      aria-hidden
    >
      <circle
        cx="50"
        cy="50"
        r={RADIUS}
        fill="none"
        strokeWidth="12"
        className="stroke-border"
      />
      {clamped > 0 ? (
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          className="stroke-primary transition-[stroke-dashoffset] duration-700"
        />
      ) : null}
    </svg>
  );
}
