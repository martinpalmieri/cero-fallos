// Spanish copy for the simulacro result. Pure helpers so the singular and
// plural variants can be covered by unit tests.

export function unansweredResultLine(unanswered: number): string | null {
  if (unanswered <= 0) return null;
  if (unanswered === 1) {
    return "Has dejado 1 pregunta sin responder, que cuenta como un fallo.";
  }
  return `Has dejado ${unanswered} preguntas sin responder. Cada una cuenta como un fallo.`;
}

export function unansweredCorrectionNote(unanswered: number): string | null {
  if (unanswered <= 0) return null;
  return "Puedes revisar aquí las preguntas sin responder, pero no se añaden a tu repaso de fallos.";
}
