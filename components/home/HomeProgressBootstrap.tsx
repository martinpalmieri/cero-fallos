import { QUESTION_PROGRESS_STORAGE_KEY } from "@/lib/progress/localProgress";
import { pageContainerClass } from "@/lib/ui/layout";

// This static parser-time script only marks its own element. It never writes
// saved values into the DOM. Keep its narrow activity check in step with
// hasStudyActivity and the persisted progress normalizer.
const script = `(() => {
  const marker = document.currentScript;
  try {
    const raw = JSON.parse(localStorage.getItem(${JSON.stringify(QUESTION_PROGRESS_STORAGE_KEY)}) || "null");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return;
    const answered = (count) => Number.isSafeInteger(count) && count > 0;
    const returning = Object.values(raw).some((row) =>
      row && typeof row.questionId === "string" && row.questionId.length > 0 &&
      (answered(row.timesCorrect) || answered(row.timesWrong)));
    if (!returning) return;
    window.setTimeout(() => {
      if (!marker.parentElement?.querySelector(":scope > [data-home-ready]")) {
        marker.setAttribute("data-home-fallback", "");
      }
      marker.removeAttribute("data-home-pending");
    }, 1200);
    marker.setAttribute("data-home-pending", "");
  } catch {
    // Storage or JavaScript failure leaves the server-rendered page visible.
  }
})();`;

export function HomeProgressBootstrap() {
  return (
    <>
      <script suppressHydrationWarning>{script}</script>
      <p className={`home-progress-loading absolute inset-x-0 top-10 text-sm text-muted-foreground ${pageContainerClass}`}>
        Cargando tu progreso
      </p>
    </>
  );
}
