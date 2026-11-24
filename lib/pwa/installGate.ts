export type PwaInstallGateInput = {
  standalone: boolean;
  dismissed: boolean;
  visitCount: number;
  examCompleted: boolean;
  pendingMistakes: number;
};

/**
 * Do not ask on the first casual visit.
 * A later visit, a finished simulacro, or saved mistakes are enough context.
 */
export function canOfferPwaInstall(input: PwaInstallGateInput): boolean {
  if (input.standalone || input.dismissed) return false;
  return (
    input.visitCount >= 2 ||
    input.examCompleted ||
    input.pendingMistakes > 0
  );
}
