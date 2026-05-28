export const DOM_BUTTON_REGISTRY_KEY = "domButtons";
export const DOM_BUTTON_OVERLAY_KEY = "domButtonOverlay";

export type DomButtonState = {
  token: number;
  label: string;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
};

export type PositionedDomButton = DomButtonState & {
  left: number;
  top: number;
  widthPx: number;
  heightPx: number;
};
