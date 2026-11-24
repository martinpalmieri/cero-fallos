import type { ReactNode } from "react";
import {
  answerOptionCorrectBadgeClass,
  answerOptionCorrectClass,
  answerOptionCorrectRevealClass,
  answerOptionDefaultBadgeClass,
  answerOptionDefaultClass,
  answerOptionDimmedClass,
  answerOptionSelectedBadgeClass,
  answerOptionSelectedClass,
  answerOptionWrongBadgeClass,
  answerOptionWrongClass,
} from "@/lib/ui/answerOptionStyles";
import { IconCheckCircle } from "@/lib/ui/icons";

export type AnswerOptionState =
  | "default"
  | "selected"
  | "correct"
  | "wrong"
  | "correct_reveal"
  | "dimmed";

type AnswerOptionProps = {
  id: string;
  label: string;
  text: string;
  state?: AnswerOptionState;
  disabled?: boolean;
  onClick?: () => void;
  /** Extra status text announced / shown after feedback (e.g. "Correcta"). */
  statusLabel?: string;
};

function stateClasses(state: AnswerOptionState): {
  button: string;
  badge: string;
} {
  switch (state) {
    case "selected":
      return {
        button: answerOptionSelectedClass,
        badge: answerOptionSelectedBadgeClass,
      };
    case "correct":
      return {
        button: answerOptionCorrectClass,
        badge: answerOptionCorrectBadgeClass,
      };
    case "wrong":
      return {
        button: answerOptionWrongClass,
        badge: answerOptionWrongBadgeClass,
      };
    case "correct_reveal":
      return {
        button: answerOptionCorrectRevealClass,
        badge: answerOptionCorrectBadgeClass,
      };
    case "dimmed":
      return {
        button: answerOptionDimmedClass,
        badge: answerOptionDefaultBadgeClass,
      };
    default:
      return {
        button: answerOptionDefaultClass,
        badge: answerOptionDefaultBadgeClass,
      };
  }
}

export function AnswerOption({
  id,
  label,
  text,
  state = "default",
  disabled = false,
  onClick,
  statusLabel,
}: AnswerOptionProps) {
  const { button, badge } = stateClasses(state);
  const showCheck =
    state === "correct" || state === "correct_reveal";
  const showCross = state === "wrong";

  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={
        state === "selected" || state === "correct" || state === "wrong"
          ? true
          : state === "default"
            ? false
            : undefined
      }
      className={`group flex min-h-14 w-full items-start gap-3 rounded-card border px-4 py-3.5 text-left text-base transition-colors disabled:cursor-default sm:min-h-16 sm:gap-4 sm:px-5 sm:py-4 ${button}`}
    >
      <span className={badge} aria-hidden>
        {label}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
        <span className="leading-relaxed text-foreground">{text}</span>
        {statusLabel ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em]">
            {showCheck ? (
              <IconCheckCircle className="h-3.5 w-3.5" />
            ) : null}
            {showCross ? <WrongMark /> : null}
            {statusLabel}
          </span>
        ) : null}
      </span>
    </button>
  );
}

function WrongMark() {
  return (
    <svg
      viewBox="0 0 14 14"
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M3 3l8 8M11 3l-8 8" strokeLinecap="round" />
    </svg>
  );
}

type AnswerListProps = {
  children: ReactNode;
  busy?: boolean;
};

export function AnswerList({ children, busy }: AnswerListProps) {
  return (
    <ul className="flex flex-col gap-3" role="list" aria-busy={busy}>
      {children}
    </ul>
  );
}
