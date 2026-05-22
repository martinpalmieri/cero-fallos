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
  wrongCount: number;
  questionIndex: number;
  questionTotal: number;
  dialogue?: DrivingDialogue | null;
};

const bubbleToneStyles: Record<
  DrivingDialogue["tone"],
  { bg: string; border: string; tail: string }
> = {
  positive: {
    bg: "bg-[#e8f5e9]",
    border: "border-[#2d6b3a]",
    tail: "border-t-[#e8f5e9]",
  },
  warning: {
    bg: "bg-[#fff8e1]",
    border: "border-[#8b6914]",
    tail: "border-t-[#fff8e1]",
  },
  success: {
    bg: "bg-[#d4edda]",
    border: "border-[#087f4f]",
    tail: "border-t-[#d4edda]",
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
      className="absolute bottom-[calc(100%+2px)] left-1/2 z-20 w-[min(13rem,calc(100%-0.75rem))] -translate-x-1/2 sm:left-[78%] sm:w-[min(18rem,calc(100vw-2rem))] sm:-translate-x-[80%]"
    >
      <div
        className={`relative border-2 px-2 py-1.5 shadow-[2px_2px_0_0_#061E33] sm:px-2.5 sm:py-2 ${styles.bg} ${styles.border}`}
      >
        {dialogue.title ? (
          <p className="mb-0.5 text-[9px] font-bold uppercase tracking-wide text-foreground/70 sm:text-[10px]">
            {dialogue.title}
          </p>
        ) : null}
        {hasStructuredFeedback ? (
          <div className="max-h-[72px] space-y-0.5 overflow-y-auto sm:max-h-[110px] sm:space-y-1">
            {dialogue.correctAnswer ? (
              <p className="text-[10px] font-semibold leading-snug text-foreground sm:text-[11px]">
                {dialogue.correctAnswer}
              </p>
            ) : null}
            {dialogue.explanation ? (
              <p className="text-[10px] leading-snug text-foreground/85 sm:text-xs">
                {dialogue.explanation}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-[10px] font-semibold leading-snug text-foreground sm:text-[11px]">
            {dialogue.text}
          </p>
        )}
      </div>
      <div
        className="absolute -bottom-[7px] left-[74%] h-0 w-0 -translate-x-1/2 border-x-[6px] border-x-transparent border-t-[8px] border-t-foreground"
        aria-hidden="true"
      />
      <div
        className={`absolute -bottom-[6px] left-[74%] h-0 w-0 -translate-x-1/2 border-x-[5px] border-x-transparent border-t-[7px] ${styles.tail}`}
        aria-hidden="true"
      />
    </div>
  );
}

export function DrivingScene({
  progress,
  state,
  wrongCount,
  questionIndex,
  questionTotal,
  dialogue = null,
}: DrivingSceneProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const isMoving = state === "driving";
  const isFinish = state === "success";
  const showDialogue = Boolean(dialogue && !isFinish);

  const routeScale = isFinish ? 1.07 : 1.04 + clampedProgress * 0.00055;
  const routeLift = isFinish ? 10 : clampedProgress * 0.16;

  return (
    <div className="relative h-full min-h-0 w-full shrink-0 overflow-hidden border border-foreground/20 bg-[#5a6a72] shadow-[2px_2px_0_0_#061E33] sm:border-2 sm:shadow-[4px_4px_0_0_#061E33]">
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

      <div className="absolute left-1.5 right-1.5 top-1.5 z-20 flex flex-col gap-0.5 sm:left-3 sm:right-3 sm:top-3 sm:gap-1">
        <div className="flex items-center justify-between gap-1 border border-foreground bg-surface-strong px-1.5 py-0.5 text-[9px] font-bold text-white shadow-[1px_1px_0_0_#061E33] sm:flex-wrap sm:gap-0.5 sm:border-2 sm:px-2 sm:text-xs sm:shadow-[2px_2px_0_0_#061E33]">
          {isFinish ? (
            <>
              <span>Ruta completa</span>
              <span>{wrongCount <= 2 ? "Aprobada" : "Para repasar"}</span>
            </>
          ) : (
            <>
              <span>
                {questionIndex}/{questionTotal}
              </span>
              <span>Fallos {wrongCount}/3</span>
              <span className="hidden sm:inline">
                Ruta {clampedProgress}%
              </span>
            </>
          )}
        </div>
        {!isFinish ? (
          <div className="h-1.5 overflow-hidden border border-foreground bg-black/30 shadow-[1px_1px_0_0_#061E33] sm:h-2 sm:border-2 sm:shadow-[2px_2px_0_0_#061E33]">
            <div
              className="h-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
        ) : (
          <div className="h-1.5 overflow-hidden border border-foreground bg-black/30 shadow-[1px_1px_0_0_#061E33] sm:h-2 sm:border-2 sm:shadow-[2px_2px_0_0_#061E33]">
            <div className="h-full w-full bg-primary" />
          </div>
        )}
      </div>
    </div>
  );
}
