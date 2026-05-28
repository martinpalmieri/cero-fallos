import Phaser from "phaser";
import { DriveScene } from "./scenes/DriveScene";
import { getGameDimensions } from "./gameDimensions";
import type { GameAnalyticsCallbacks, GameQuestion } from "../types";

export type CreateDrivingGameOptions = {
  parent: HTMLElement;
  questions: GameQuestion[];
  analytics: GameAnalyticsCallbacks;
  domButtonOverlay?: boolean;
};

export type DisplayScaleSnapshot = {
  frameWidth: number;
  frameHeight: number;
  gameWidth: number;
  gameHeight: number;
};

/** Returns true when the Phaser game size was updated. */
export function applyGameDisplayScale(
  game: Phaser.Game,
  frame: HTMLElement,
  last?: DisplayScaleSnapshot,
): DisplayScaleSnapshot {
  const frameWidth = frame.clientWidth;
  const frameHeight = frame.clientHeight;
  const { width, height } = getGameDimensions({
    width: frameWidth,
    height: frameHeight,
  });

  const snapshot: DisplayScaleSnapshot = {
    frameWidth,
    frameHeight,
    gameWidth: width,
    gameHeight: height,
  };

  const frameUnchanged =
    last !== undefined &&
    last.frameWidth === frameWidth &&
    last.frameHeight === frameHeight;

  const gameUnchanged =
    game.scale.width === width && game.scale.height === height;

  if (frameUnchanged && gameUnchanged) {
    return snapshot;
  }

  if (!gameUnchanged) {
    game.scale.setGameSize(width, height);
    game.scale.refresh();
  }

  return snapshot;
}

export function createDrivingGame({
  parent,
  questions,
  analytics,
  domButtonOverlay = false,
}: CreateDrivingGameOptions): Phaser.Game {
  const { width, height } = getGameDimensions({
    width: parent.clientWidth,
    height: parent.clientHeight,
  });

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width,
    height,
    backgroundColor: "#071d2c",
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [DriveScene],
    input: {
      activePointers: 2,
    },
    fps: {
      target: 60,
    },
    callbacks: {
      preBoot: (game) => {
        game.registry.set("questions", questions);
        game.registry.set("analytics", analytics);
        game.registry.set("domButtonOverlay", domButtonOverlay);
      },
    },
  });
}

export function waitForElementLayout(
  el: HTMLElement,
  timeoutMs = 3000,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const started = performance.now();

    const check = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        resolve();
        return;
      }
      if (performance.now() - started > timeoutMs) {
        reject(new Error("Game frame did not receive a layout size in time."));
        return;
      }
      requestAnimationFrame(check);
    };

    check();
  });
}
