export type DriveStatus = "moving" | "stopped" | "finished";

export type InstructorTone = "neutral" | "success" | "warning" | "finish";

export type GameScenePhase =
  | "intro"
  | "driving"
  | "answer_feedback"
  | "won"
  | "lost"
  | "finished";

export type DrivingSceneProps = {
  progress: number;
  driveStatus: DriveStatus;
  phase: GameScenePhase;
  correctCount: number;
  correctToWin: number;
  instructorMessage?: string;
  instructorTone?: InstructorTone;
  className?: string;
};

const bubbleToneClasses: Record<
  InstructorTone,
  { box: string; pointer: string }
> = {
  neutral: {
    box: "border-border bg-surface text-foreground",
    pointer: "border-t-surface",
  },
  success: {
    box: "border-success/40 bg-success-soft text-foreground",
    pointer: "border-t-[var(--color-success-soft)]",
  },
  warning: {
    box: "border-primary/50 bg-warning-soft text-foreground",
    pointer: "border-t-[var(--color-warning-soft)]",
  },
  finish: {
    box: "border-success/40 bg-success-soft text-foreground",
    pointer: "border-t-[var(--color-success-soft)]",
  },
};

function InstructorBubble({
  message,
  tone,
}: {
  message: string;
  tone: InstructorTone;
}) {
  const styles = bubbleToneClasses[tone];

  return (
    <div
      className="instructor-bubble absolute bottom-[calc(100%+8px)] left-1/2 z-30 w-[min(15rem,calc(100vw-2rem))] -translate-x-[18%] sm:left-auto sm:right-[-10%] sm:w-[min(20rem,360px)] sm:translate-x-0"
      aria-hidden="true"
    >
      <div
        className={`instructor-bubble-panel relative rounded-xl border px-3 py-2 shadow-soft sm:px-3.5 sm:py-2.5 ${styles.box}`}
      >
        <div className="flex items-start gap-2.5 sm:gap-3">
          <div
            className="instructor-bubble-avatar mt-0.5 h-9 w-9 shrink-0 rounded-md border border-border-strong bg-black sm:h-10 sm:w-10"
            aria-hidden="true"
          />
          <p className="font-heading text-[12px] font-bold leading-snug sm:text-sm">
            {message}
          </p>
        </div>
        <span
          className={`instructor-bubble-pointer absolute -bottom-1.5 right-[22%] h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent sm:right-[26%] ${styles.pointer}`}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export function DrivingScene({
  progress,
  driveStatus,
  phase,
  correctCount,
  correctToWin,
  instructorMessage,
  instructorTone = "neutral",
  className = "",
}: DrivingSceneProps) {
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const isMoving = driveStatus === "moving";
  const isFinishedVisual = driveStatus === "finished";
  const isFinalStretch = correctCount >= Math.max(0, correctToWin - 1);
  const showFinishBanner = isFinishedVisual || phase === "won" || isFinalStretch;
  const showInstructorBubble =
    Boolean(instructorMessage) && phase === "answer_feedback";

  const routeScale = isFinishedVisual
    ? 1.07
    : 1.04 + clampedProgress * 0.00055;
  const routeLift = isFinishedVisual ? 10 : clampedProgress * 0.16;

  return (
    <div
      className={`game-scene-frame relative w-full overflow-hidden ${className}`}
    >
      <div
        className="absolute inset-0 overflow-hidden bg-[#5a6a72]"
        aria-hidden="true"
      >
        <img
          src="/game/coastal-road-bg.png"
          alt=""
          width={960}
          height={540}
          decoding="async"
          fetchPriority="high"
          loading="eager"
          className={`pixelated absolute inset-0 h-full w-full object-cover object-[center_90%] transition-transform duration-[1400ms] ease-out ${isMoving ? "road-moving" : ""}`}
          style={{
            transform: `scale(${routeScale}) translateY(-${routeLift}%)`,
            transformOrigin: "center 90%",
          }}
        />
      </div>

      {showFinishBanner ? (
        <img
          src="/game/finish-banner.png"
          alt=""
          width={560}
          height={178}
          decoding="async"
          loading="lazy"
          className="pixelated absolute left-1/2 top-[12%] z-[5] h-auto w-[44%] max-w-[260px] -translate-x-1/2 sm:top-[14%] sm:max-w-[320px]"
        />
      ) : null}

      <div
        className={`absolute left-1/2 z-10 w-[42%] min-w-[140px] max-w-[220px] sm:w-[30%] sm:max-w-[280px] ${isMoving ? "car-driving" : "-translate-x-1/2"} ${driveStatus === "stopped" ? "car-stopped" : ""}`}
        style={{ bottom: "calc(env(safe-area-inset-bottom, 0px))" }}
        aria-hidden="true"
      >
        {showInstructorBubble && instructorMessage ? (
          <InstructorBubble message={instructorMessage} tone={instructorTone} />
        ) : null}
        <div className="overflow-hidden">
          <img
            src="/game/driving-school-car.png"
            alt=""
            width={400}
            height={365}
            decoding="async"
            loading="eager"
            className="pixelated block h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}
