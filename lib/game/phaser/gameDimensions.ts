export const BASE_GAME_WIDTH = 390;
export const BASE_GAME_HEIGHT = 844;

const PORTRAIT_MAX_WIDTH = 767;

/** Use the canvas frame size — reliable in Chrome device emulation (not window.matchMedia). */
export function getGameDimensions(viewport?: {
  width: number;
  height: number;
}): { width: number; height: number } {
  const viewW = viewport?.width ?? 0;
  const viewH = viewport?.height ?? 0;

  if (viewW <= 0 || viewH <= 0) {
    return { width: BASE_GAME_WIDTH, height: BASE_GAME_HEIGHT };
  }

  const isPortraitFrame = viewH >= viewW || viewW <= PORTRAIT_MAX_WIDTH;

  if (isPortraitFrame) {
    return { width: BASE_GAME_WIDTH, height: BASE_GAME_HEIGHT };
  }

  const width = Math.max(
    BASE_GAME_WIDTH,
    Math.round(BASE_GAME_HEIGHT * (viewW / viewH)),
  );

  return { width, height: BASE_GAME_HEIGHT };
}
