import Phaser from "phaser";

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export type FittedTextOptions = {
  fontFamily: string;
  color: string;
  align?: "left" | "center" | "right";
  fontStyle?: string;
  startSize?: number;
  minSize?: number;
  maxWidth: number;
  maxHeight: number;
  originX?: number;
  originY?: number;
};

export function addFittedText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  options: FittedTextOptions,
): Phaser.GameObjects.Text {
  const textObj = scene.add.text(x, y, text, {
    fontFamily: options.fontFamily,
    fontSize: `${options.startSize ?? 16}px`,
    color: options.color,
    fontStyle: options.fontStyle ?? "",
    align: options.align ?? "center",
    wordWrap: { width: options.maxWidth, useAdvancedWrap: true },
  });

  if (options.originX !== undefined || options.originY !== undefined) {
    textObj.setOrigin(options.originX ?? 0.5, options.originY ?? 0.5);
  }

  applyFittedText(textObj, text, options);
  return textObj;
}

export function applyFittedText(
  textObj: Phaser.GameObjects.Text,
  text: string,
  options: FittedTextOptions,
): void {
  const {
    fontFamily,
    color,
    align = "center",
    fontStyle = "",
    startSize = 16,
    minSize = 10,
    maxWidth,
    maxHeight,
  } = options;

  if (options.originX !== undefined || options.originY !== undefined) {
    textObj.setOrigin(options.originX ?? 0.5, options.originY ?? 0.5);
  }

  let fontSize = startSize;
  textObj.setText(text);
  textObj.setStyle({
    fontFamily,
    fontSize: `${fontSize}px`,
    color,
    fontStyle,
    align,
    wordWrap: { width: maxWidth, useAdvancedWrap: true },
  });

  while (
    (textObj.height > maxHeight || textObj.width > maxWidth) &&
    fontSize > minSize
  ) {
    fontSize -= 1;
    textObj.setFontSize(fontSize);
  }

  if (textObj.height > maxHeight) {
    let truncated = text.trim();
    while (truncated.length > 3) {
      truncated = `${truncated.slice(0, -1).trimEnd()}…`;
      textObj.setText(truncated);
      if (textObj.height <= maxHeight) break;
    }
  }
}

export type GateDimensions = {
  width: number;
  height: number;
  laneWidth: number;
  badgeSize: number;
  padding: number;
  horizontalLayout: boolean;
};

export function computeGateDimensions(
  roadWidth: number,
  gameHeight: number,
): GateDimensions {
  const laneGap = 10;
  const laneWidth = roadWidth / 2 - laneGap;
  // Never wider than the lane; never let both gates overlap in the center.
  const maxGateWidth = Math.max(56, Math.min(laneWidth - 4, (roadWidth - 16) / 2));
  const width = clamp(laneWidth * 0.9, 56, maxGateWidth);
  const height = clamp(gameHeight * 0.1, 80, 130);
  const padding = clamp(width * 0.08, 8, 14);
  const badgeSize = clamp(height * 0.36, 30, 46);
  const horizontalLayout = width >= 148 && laneWidth >= 95;

  return {
    width,
    height,
    laneWidth,
    badgeSize,
    padding,
    horizontalLayout,
  };
}
