/** Reliable on real phones — do not use Phaser device.input.touch for UI overlays. */
export function isCoarsePointerDevice(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}
