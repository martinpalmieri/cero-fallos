import type { DomButtonState, PositionedDomButton } from "./domButton";

export function layoutDomButtons(
  frame: HTMLElement,
  canvas: HTMLCanvasElement,
  gameWidth: number,
  gameHeight: number,
  buttons: DomButtonState[],
): PositionedDomButton[] {
  if (buttons.length === 0 || gameWidth <= 0 || gameHeight <= 0) {
    return [];
  }

  const frameRect = frame.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  if (canvasRect.width <= 0 || canvasRect.height <= 0) {
    return [];
  }

  const offsetLeft = canvasRect.left - frameRect.left;
  const offsetTop = canvasRect.top - frameRect.top;
  const scaleX = canvasRect.width / gameWidth;
  const scaleY = canvasRect.height / gameHeight;

  return buttons.map((button) => {
    const widthPx = button.width * scaleX;
    const heightPx = button.height * scaleY;

    return {
      ...button,
      left: offsetLeft + button.centerX * scaleX - widthPx / 2,
      top: offsetTop + button.centerY * scaleY - heightPx / 2,
      widthPx,
      heightPx,
    };
  });
}
