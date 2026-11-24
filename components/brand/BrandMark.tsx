import Link from "next/link";

type BrandMarkProps = {
  /** Visual size. Header is compact; footer can be a touch larger. */
  size?: "sm" | "md" | "lg";
  href?: string | null;
  className?: string;
  /** Accessible name when used as a link. */
  label?: string;
};

const sizeClass: Record<
  NonNullable<BrandMarkProps["size"]>,
  { root: string; text: string; strokes: string }
> = {
  /** Compact contexts (e.g. dense mobile chrome). */
  sm: { root: "gap-1", text: "text-sm", strokes: "h-8 w-[1.125rem]" },
  /** Default header / footer mark — should read as brand, not nav text. */
  md: { root: "gap-1.5", text: "text-lg", strokes: "h-10 w-5" },
  lg: { root: "gap-2", text: "text-xl", strokes: "h-12 w-6" },
};

/** Two yellow road-mark strokes — sits tight against the wordmark. */
function RoadStrokes({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 14 32"
      className={`shrink-0 overflow-visible ${className}`}
      aria-hidden
      fill="none"
    >
      <path
        d="M1 30 L10 2"
        stroke="var(--cf-yellow)"
        strokeWidth="3.5"
        strokeLinecap="square"
      />
      <path
        d="M6.5 30 L15.5 2"
        stroke="var(--cf-yellow)"
        strokeWidth="3.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

/**
 * Option B wordmark: stacked CERO / FALLOS with two yellow road-mark strokes.
 * HTML type + compact SVG strokes so spacing stays tight at any font metric.
 */
export function BrandMark({
  size = "md",
  href = "/",
  className = "",
  label = "Cero Fallos — inicio",
}: BrandMarkProps) {
  const s = sizeClass[size];

  const mark = (
    <span
      className={`inline-flex items-center ${s.root} ${className}`.trim()}
    >
      <span
        className={`flex flex-col font-extrabold leading-[0.88] tracking-[-0.045em] text-foreground ${s.text}`}
        aria-hidden={href ? true : undefined}
      >
        <span>CERO</span>
        <span>FALLOS</span>
      </span>
      <RoadStrokes className={s.strokes} />
    </span>
  );

  if (!href) {
    return (
      <span role="img" aria-label={label} className="inline-flex">
        {mark}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex shrink-0 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      {mark}
    </Link>
  );
}
