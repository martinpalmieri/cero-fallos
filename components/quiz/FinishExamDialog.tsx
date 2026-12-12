"use client";

type FinishExamDialogProps = {
  open: boolean;
  unansweredCount: number;
  onCancel: () => void;
  onConfirm: () => void;
};

export function FinishExamDialog({
  open,
  unansweredCount,
  onCancel,
  onConfirm,
}: FinishExamDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-foreground/40 p-4 sm:items-center"
      role="presentation"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="finish-exam-title"
        aria-describedby="finish-exam-desc"
        className="w-full max-w-md rounded-card border border-border bg-surface p-5 shadow-raised sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <h2
          id="finish-exam-title"
          className="font-heading text-xl font-extrabold tracking-tight text-foreground"
        >
          ¿Entregar el simulacro?
        </h2>
        <p
          id="finish-exam-desc"
          className="mt-2 text-sm leading-relaxed text-muted-foreground"
        >
          Todavía tienes{" "}
          <strong className="font-bold text-foreground">
            {unansweredCount}{" "}
            {unansweredCount === 1 ? "pregunta" : "preguntas"} sin responder
          </strong>
          . Las preguntas en blanco cuentan como fallo.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row-reverse">
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-control border border-foreground bg-foreground px-5 font-heading text-sm font-bold text-background transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Entregar simulacro
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-control border border-border-strong bg-surface px-5 font-heading text-sm font-bold text-foreground transition-colors hover:border-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Volver al simulacro
          </button>
        </div>
      </div>
    </div>
  );
}
