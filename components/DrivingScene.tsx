export type DrivingSceneState = "driving" | "stopped" | "success";

export type DrivingDialogue = {
  tone: "positive" | "warning" | "success";
  speaker: "instructor";
  title?: string;
  text?: string;
  correctAnswer?: string;
  explanation?: string;
};

type DrivingSceneProps = {
  progress: number;
  state: DrivingSceneState;
  dialogue?: DrivingDialogue | null;
};

const bubbleToneStyles: Record<
  DrivingDialogue["tone"],
  { container: string; label: string }
> = {
  positive: {
    container: "rounded-2xl border border-success/30 bg-success-soft p-3",
    label: "text-success",
  },
  warning: {
    container: "rounded-2xl border border-primary/40 bg-warning-soft p-3",
    label: "text-foreground",
  },
  success: {
    container: "rounded-2xl border border-success/30 bg-success-soft p-3",
    label: "text-success",
  },
};

function InstructorBubble({ dialogue }: { dialogue: DrivingDialogue }) {
  const styles = bubbleToneStyles[dialogue.tone];
  const hasStructuredFeedback =
    dialogue.correctAnswer !== undefined || dialogue.explanation !== undefined;

  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute bottom-[calc(100%+4px)] left-1/2 z-20 w-[min(14rem,calc(100%-0.75rem))] -translate-x-1/2 sm:left-[78%] sm:w-[min(18rem,calc(100vw-2rem))] sm:-translate-x-[80%]"
    >
      <div className={styles.container}>
        {dialogue.title ? (
          <p
            className={`mb-1 text-[10px] font-bold uppercase tracking-wide sm:text-xs ${styles.label}`}
          >
            {dialogue.title}
          </p>
        ) : null}
        {hasStructuredFeedback ? (
          <div className="max-h-[72px] space-y-1 overflow-y-auto sm:max-h-[100px]">
            {dialogue.correctAnswer ? (
              <p className="text-[10px] font-semibold leading-snug text-foreground sm:text-xs">
                <span className="text-danger">Incorrecta.</span>{" "}
                {dialogue.correctAnswer}
              </p>
            ) : null}
            {dialogue.explanation ? (
              <p className="text-[10px] leading-snug text-muted-foreground sm:text-xs">
                {dialogue.explanation}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-[10px] font-semibold leading-snug text-foreground sm:text-xs">
            {dialogue.text}
          </p>
        )}
      </div>
    </div>
  );
}

export function DrivingScene({
  progress,
  state,
  dialogue = null,
}: DrivingSceneProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const isMoving = state === "driving";
  const isFinish = state === "success";
  const showDialogue = Boolean(dialogue && !isFinish);

  const routeScale = isFinish ? 1.07 : 1.04 + clampedProgress * 0.00055;
  const routeLift = isFinish ? 10 : clampedProgress * 0.16;

  return (
    <div className="relative h-full min-h-0 w-full shrink-0 overflow-hidden rounded-xl bg-[#5a6a72]">
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="/game/coastal-road-bg.png"
          alt=""
          aria-hidden="true"
          width={1280}
          height={720}
          decoding="async"
          fetchPriority="high"
          loading="eager"
          className="pixelated absolute inset-0 h-full w-full object-cover object-bottom transition-transform duration-[1400ms] ease-out"
          style={{
            transform: `scale(${routeScale}) translateY(-${routeLift}%)`,
            transformOrigin: "center 88%",
          }}
        />
      </div>

      {isFinish ? (
        <img
          src="/game/finish-banner.png?v=2"
          alt=""
          aria-hidden="true"
          width={560}
          height={200}
          decoding="async"
          loading="lazy"
          className="pixelated absolute left-1/2 top-[9%] z-[5] h-auto w-[46%] max-w-[240px] -translate-x-1/2 sm:top-[11%] sm:max-w-[280px]"
        />
      ) : null}

      <div
        className={`absolute bottom-0 left-1/2 w-[26%] min-w-[88px] max-w-[118px] sm:max-w-[136px] md:max-w-[150px] ${showDialogue ? "z-30" : "z-10"} ${isMoving ? "car-driving" : "-translate-x-1/2"} ${state === "stopped" ? "car-stopped" : ""}`}
      >
        {showDialogue && dialogue ? (
          <InstructorBubble dialogue={dialogue} />
        ) : null}
        <div className="overflow-hidden [clip-path:inset(0_0_5px_0)]">
          <img
            src="/game/driving-school-car.png"
            alt=""
            aria-hidden="true"
            width={400}
            height={320}
            decoding="async"
            loading="eager"
            className="pixelated block h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}
