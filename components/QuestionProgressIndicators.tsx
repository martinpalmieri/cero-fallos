export type QuestionIndicatorStatus = "pending" | "correct" | "wrong";

type QuestionProgressIndicatorsProps = {
  total: number;
  currentIndex: number;
  getStatus: (index: number) => QuestionIndicatorStatus;
  ariaLabel?: string;
};

export function QuestionProgressIndicators({
  total,
  currentIndex,
  getStatus,
  ariaLabel = "Progreso de la sesión",
}: QuestionProgressIndicatorsProps) {
  return (
    <ol
      className="flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto px-2 py-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:flex-wrap sm:gap-2 sm:overflow-visible sm:px-0 sm:py-0 [&::-webkit-scrollbar]:hidden"
      aria-label={ariaLabel}
    >
      {Array.from({ length: total }, (_, index) => {
        const status = getStatus(index);
        const isCurrent = index === currentIndex;

        let stateClass = "border-border bg-background text-muted-foreground";
        let label = "Pendiente";

        if (status === "correct") {
          stateClass = "border-success bg-success-soft text-success";
          label = "Correcta";
        } else if (status === "wrong") {
          stateClass = "border-danger bg-danger-soft text-danger";
          label = "Incorrecta";
        }

        if (isCurrent) {
          stateClass = `${stateClass} border-primary font-bold text-foreground ring-2 ring-primary`;
          label = `${label} · actual`;
        }

        return (
          <li key={index} className="shrink-0">
            <span
              aria-label={`Pregunta ${index + 1}: ${label}`}
              className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-semibold sm:h-8 sm:w-8 sm:text-xs ${stateClass}`}
            >
              {index + 1}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
