export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

export function formatWrongLabel(wrong: number): string {
  if (wrong === 1) return "1 fallo";
  return `${wrong} fallos`;
}

export function buildExamShareText(args: {
  passed: boolean;
  wrong: number;
  total: number;
  seconds: number;
}): string {
  return [
    args.passed ? "SIMULACRO APROBADO" : "SIMULACRO NO APROBADO",
    formatWrongLabel(args.wrong),
    `${args.total} preguntas · ${formatDuration(args.seconds)}`,
    "",
    "¿Me ganas?",
  ].join("\n");
}

export function challengeLandingCopy(wrong: number): {
  lead: string;
  prompt: string;
} {
  if (wrong === 0) {
    return {
      lead: "Alguien hizo este simulacro sin fallos.",
      prompt: "¿Puedes igualarlo?",
    };
  }
  return {
    lead: `Alguien hizo este simulacro con ${formatWrongLabel(wrong)}.`,
    prompt: "¿Puedes hacerlo mejor?",
  };
}

export function challengeComparisonLine(
  userWrong: number,
  challengerWrong: number,
): string {
  if (userWrong < challengerWrong) return "Has tenido menos fallos.";
  if (userWrong === challengerWrong) return "Habéis quedado iguales.";
  return "El reto tenía menos fallos.";
}
