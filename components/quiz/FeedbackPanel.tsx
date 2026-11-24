import type { ReactNode } from "react";
import { IconCheckCircle } from "@/lib/ui/icons";

type FeedbackPanelProps = {
  isCorrect: boolean;
  correctAnswerText?: string;
  explanation: string;
  trust?: ReactNode;
};

export function FeedbackPanel({
  isCorrect,
  correctAnswerText,
  explanation,
  trust,
}: FeedbackPanelProps) {
  return (
    <div
      aria-live="polite"
      className={`flex flex-col gap-3 rounded-card border p-4 sm:p-5 ${
        isCorrect
          ? "border-success/40 bg-success-soft"
          : "border-danger/40 bg-danger-soft"
      }`}
    >
      <p
        className={`inline-flex items-center gap-2 font-heading text-lg font-extrabold tracking-tight ${
          isCorrect ? "text-success" : "text-danger"
        }`}
      >
        {isCorrect ? (
          <IconCheckCircle className="h-5 w-5" />
        ) : (
          <WrongIcon />
        )}
        {isCorrect ? "Correcto" : "Incorrecto"}
      </p>

      {!isCorrect && correctAnswerText ? (
        <p className="text-sm leading-relaxed text-foreground">
          <span className="font-bold">Respuesta correcta: </span>
          {correctAnswerText}
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5 border-t border-foreground/10 pt-3">
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">
          Explicación
        </p>
        <p className="text-sm leading-relaxed text-foreground sm:text-base">
          {explanation}
        </p>
      </div>

      {trust}
    </div>
  );
}

function WrongIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" strokeLinecap="round" />
    </svg>
  );
}
