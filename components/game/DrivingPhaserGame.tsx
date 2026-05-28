"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  trackDrivingGameAnswered,
  trackDrivingGameCompleted,
  trackDrivingGameStarted,
} from "@/lib/analytics/events";
import {
  DOM_BUTTON_REGISTRY_KEY,
  type DomButtonState,
} from "@/lib/game/domButton";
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
  const [loadError, setLoadError] = useState(false);
  const [domButtons, setDomButtons] = useState<DomButtonState[]>([]);

  const syncDomButtons = useCallback(() => {
    const game = gameRef.current;
    if (!game) {
      setDomButtons([]);
      return;
    }
    const buttons =
      (game.registry.get(DOM_BUTTON_REGISTRY_KEY) as DomButtonState[] | undefined) ??
      [];
    setDomButtons(buttons);
  }, []);

  const handleDomButtonClick = useCallback(
    (token: number) => {
      const game = gameRef.current;
      if (!game) return;
      const scene = game.scene.getScene("DriveScene");
      if (scene instanceof DriveScene) {
        scene.invokeDomButton(token);
      }
      syncDomButtons();
    },
    [syncDomButtons],
  );

  const buildAnalytics = useCallback((): GameAnalyticsCallbacks => {
    return {
      onStarted: (args) => {
        trackDrivingGameStarted({
          version: args.version,
          questionCount: args.questionCount,
          correctToWin: args.correctToWin,
          maxMistakes: args.maxMistakes,
          timerSeconds: args.timerSeconds,
        });
      },
      onAnswered: (args) => {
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

    const refreshScale = () => {
      if (cancelled || !gameRef.current || frameEl.clientWidth <= 0) return;
      scaleSnapshotRef.current = applyGameDisplayScale(
        gameRef.current,
        frameEl,
        scaleSnapshotRef.current,
      );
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
        setDomButtons([]);

        const game = createDrivingGame({
          parent: frameEl!,
          questions,
          analytics: buildAnalytics(),
        });

        if (cancelled) {
          game.destroy(true);
          return;
        }

        gameRef.current = game;
        game.canvas.style.touchAction = "manipulation";

        const onDomButtonsChange = () => {
          if (!cancelled) syncDomButtons();
        };
        game.registry.events.on(`changedata-${DOM_BUTTON_REGISTRY_KEY}`, onDomButtonsChange);
        game.registry.events.on(`setdata-${DOM_BUTTON_REGISTRY_KEY}`, onDomButtonsChange);

        refreshScale();
        syncDomButtons();

        window.addEventListener("resize", scheduleRefresh);
        window.visualViewport?.addEventListener("resize", scheduleRefresh);

        return () => {
          game.registry.events.off(`changedata-${DOM_BUTTON_REGISTRY_KEY}`, onDomButtonsChange);
          game.registry.events.off(`setdata-${DOM_BUTTON_REGISTRY_KEY}`, onDomButtonsChange);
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
      window.removeEventListener("resize", scheduleRefresh);
      window.visualViewport?.removeEventListener("resize", scheduleRefresh);
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
      scaleSnapshotRef.current = undefined;
      setDomButtons([]);
    };
  }, [questions, buildAnalytics, syncDomButtons]);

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
        {domButtons.map((button) => (
          <button
            key={button.token}
            type="button"
            className="game-dom-button"
            aria-label={button.label}
            style={
              {
                "--btn-bottom": `${button.bottomPercent}`,
                "--btn-width": `${button.widthPercent}`,
              } as CSSProperties
            }
            onClick={() => handleDomButtonClick(button.token)}
          />
        ))}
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
