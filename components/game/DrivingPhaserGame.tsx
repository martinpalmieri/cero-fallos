"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  trackDrivingGameAnswered,
  trackDrivingGameCompleted,
  trackDrivingGameStarted,
} from "@/lib/analytics/events";
import {
  DOM_BUTTON_REGISTRY_KEY,
  type DomButtonState,
  type PositionedDomButton,
} from "@/lib/game/domButton";
import { beginAttemptScope, isAttemptCollectable } from "@/lib/analytics/client";
import { layoutDomButtons } from "@/lib/game/domButtonLayout";
import {
  applyGameDisplayScale,
  createDrivingGame,
  type DisplayScaleSnapshot,
  waitForElementLayout,
} from "@/lib/game/phaser/createDrivingGame";
import { DriveScene } from "@/lib/game/phaser/scenes/DriveScene";
import { GameChrome } from "@/components/game/GameChrome";
import {
  GAME_CORRECT_TO_WIN,
  GAME_LOSE_ON_MISTAKE,
  GAME_TIMER_SECONDS,
  GAME_VERSION,
  type GameAnalyticsCallbacks,
  type GameQuestion,
} from "@/lib/game/types";

type DrivingPhaserGameProps = {
  questions: GameQuestion[];
};

export default function DrivingPhaserGame({ questions }: DrivingPhaserGameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<ReturnType<typeof createDrivingGame> | null>(null);
  const scaleSnapshotRef = useRef<DisplayScaleSnapshot | undefined>(undefined);
  const domButtonOverlayRef = useRef(true);
  const [loadError, setLoadError] = useState(false);
  const [positionedButtons, setPositionedButtons] = useState<PositionedDomButton[]>(
    [],
  );

  const relayoutDomButtons = useCallback(() => {
    const frameEl = frameRef.current;
    const game = gameRef.current;
    if (!frameEl || !game || !domButtonOverlayRef.current) {
      setPositionedButtons([]);
      return;
    }

    const buttons =
      (game.registry.get(DOM_BUTTON_REGISTRY_KEY) as DomButtonState[] | undefined) ??
      [];

    if (buttons.length === 0) {
      setPositionedButtons([]);
      return;
    }

    const gameW = game.scale.width;
    const gameH = game.scale.height;
    setPositionedButtons(
      layoutDomButtons(frameEl, game.canvas, gameW, gameH, buttons),
    );
  }, []);

  const invokeDomButton = useCallback(
    (token: number) => {
      const game = gameRef.current;
      if (!game) return;
      const scene = game.scene.getScene("DriveScene");
      if (scene instanceof DriveScene) {
        scene.invokeDomButton(token);
      }
      relayoutDomButtons();
    },
    [relayoutDomButtons],
  );

  const handleDomButtonPointerDown = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>, token: number) => {
      event.preventDefault();
      event.stopPropagation();
      invokeDomButton(token);
    },
    [invokeDomButton],
  );

  const handleDomButtonKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, token: number) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      event.stopPropagation();
      invokeDomButton(token);
    },
    [invokeDomButton],
  );

  const buildAnalytics = useCallback((): GameAnalyticsCallbacks => {
    // Consent scope of the current run: answers and the result are sent only
    // if the run started in the consent period that is still current.
    let runScope: string | null = null;
    return {
      onStarted: (args) => {
        runScope = beginAttemptScope();
        trackDrivingGameStarted({
          version: args.version,
          questionCount: args.questionCount,
          correctToWin: args.correctToWin,
          maxMistakes: args.maxMistakes,
          timerSeconds: args.timerSeconds,
        });
      },
      onAnswered: (args) => {
        if (!isAttemptCollectable(runScope ?? undefined)) return;
        trackDrivingGameAnswered({
          version: args.version,
          questionId: args.questionId,
          selectedOptionId: args.selectedOptionId,
          correctOptionId: args.correctOptionId,
          outcome: args.outcome,
          correctCount: args.correctCount,
          wrongCount: args.wrongCount,
          questionIndex: args.questionIndex,
        });
      },
      onCompleted: (args) => {
        if (!isAttemptCollectable(runScope ?? undefined)) return;
        trackDrivingGameCompleted({
          version: args.version,
          result: args.result,
          correct: args.correct,
          wrong: args.wrong,
          questionsAnswered: args.questionsAnswered,
        });
      },
    };
  }, []);

  useEffect(() => {
    const frameEl = frameRef.current;
    if (!frameEl || questions.length === 0) return;

    let cancelled = false;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    let domButtonPollTimer: ReturnType<typeof setInterval> | undefined;

    const refreshScale = () => {
      if (cancelled || !gameRef.current || frameEl.clientWidth <= 0) return;
      scaleSnapshotRef.current = applyGameDisplayScale(
        gameRef.current,
        frameEl,
        scaleSnapshotRef.current,
      );
      relayoutDomButtons();
    };

    const scheduleRefresh = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(refreshScale, 200);
    };

    async function initGame() {
      try {
        await waitForElementLayout(frameEl!);
        if (cancelled) return;

        if (gameRef.current) {
          gameRef.current.destroy(true);
          gameRef.current = null;
        }

        scaleSnapshotRef.current = undefined;
        setPositionedButtons([]);

        const useDomOverlay = true;
        domButtonOverlayRef.current = useDomOverlay;

        const game = createDrivingGame({
          parent: frameEl!,
          questions,
          analytics: buildAnalytics(),
          domButtonOverlay: useDomOverlay,
        });

        if (cancelled) {
          game.destroy(true);
          return;
        }

        gameRef.current = game;
        game.canvas.style.touchAction = "manipulation";

        const onDomButtonsChange = () => {
          if (!cancelled) relayoutDomButtons();
        };
        game.registry.events.on(
          `changedata-${DOM_BUTTON_REGISTRY_KEY}`,
          onDomButtonsChange,
        );
        game.registry.events.on(
          `setdata-${DOM_BUTTON_REGISTRY_KEY}`,
          onDomButtonsChange,
        );

        refreshScale();

        if (useDomOverlay) {
          let pollCount = 0;
          domButtonPollTimer = setInterval(() => {
            if (cancelled) return;
            relayoutDomButtons();
            pollCount += 1;
            const registered =
              (game.registry.get(DOM_BUTTON_REGISTRY_KEY) as DomButtonState[] | undefined)
                ?.length ?? 0;
            if (registered > 0 || pollCount >= 24) {
              clearInterval(domButtonPollTimer);
              domButtonPollTimer = undefined;
            }
          }, 250);
        }

        window.addEventListener("resize", scheduleRefresh);
        window.visualViewport?.addEventListener("resize", scheduleRefresh);

        return () => {
          game.registry.events.off(
            `changedata-${DOM_BUTTON_REGISTRY_KEY}`,
            onDomButtonsChange,
          );
          game.registry.events.off(
            `setdata-${DOM_BUTTON_REGISTRY_KEY}`,
            onDomButtonsChange,
          );
        };
      } catch {
        if (!cancelled) {
          setLoadError(true);
        }
      }
    }

    let removeRegistryListeners: (() => void) | undefined;
    void initGame().then((cleanup) => {
      removeRegistryListeners = cleanup;
    });

    return () => {
      cancelled = true;
      removeRegistryListeners?.();
      if (resizeTimer) clearTimeout(resizeTimer);
      if (domButtonPollTimer) clearInterval(domButtonPollTimer);
      window.removeEventListener("resize", scheduleRefresh);
      window.visualViewport?.removeEventListener("resize", scheduleRefresh);
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
      scaleSnapshotRef.current = undefined;
      setPositionedButtons([]);
    };
  }, [questions, buildAnalytics, relayoutDomButtons]);

  if (loadError) {
    return (
      <div className="game-shell">
        <GameChrome />
        <div className="game-fallback">
          <p>No se pudo cargar la ruta de autoescuela.</p>
          <p className="text-muted-foreground">
            Prueba con{" "}
            <Link href="/practice" className="font-semibold underline">
              Practicar preguntas
            </Link>{" "}
            o{" "}
            <Link href="/test" className="font-semibold underline">
              Simulacro
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="game-shell">
      <GameChrome />
      <div
        ref={frameRef}
        className="game-canvas-frame"
        aria-label="Ruta de autoescuela"
        role="application"
      >
        {positionedButtons.length > 0 ? (
          <div className="game-dom-button-layer" aria-hidden>
            {positionedButtons.map((button) => (
              <button
                key={button.token}
                type="button"
                className="game-dom-button"
                aria-label={button.label}
                style={{
                  left: `${button.left}px`,
                  top: `${button.top}px`,
                  width: `${button.widthPx}px`,
                  height: `${button.heightPx}px`,
                }}
                onPointerDown={(event) =>
                  handleDomButtonPointerDown(event, button.token)
                }
                onKeyDown={(event) => handleDomButtonKeyDown(event, button.token)}
              />
            ))}
          </div>
        ) : null}
      </div>
      <p className="game-hint sr-only">
        Toca la mitad izquierda para el carril A o la derecha para el carril B.
        En escritorio también puedes usar A, D o las flechas izquierda y derecha.
        Objetivo: {GAME_CORRECT_TO_WIN} correctas. Máximo {GAME_LOSE_ON_MISTAKE}{" "}
        fallos. {GAME_TIMER_SECONDS} segundos por pregunta. Versión{" "}
        {GAME_VERSION}.
      </p>
    </div>
  );
}
