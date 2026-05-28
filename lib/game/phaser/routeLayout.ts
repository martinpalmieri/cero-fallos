/** Vertically tileable orthographic road strip (724×2172). */
export const ROUTE_ASSET = {
  key: "route-main",
  path: "/game/route.png",
  nativeWidth: 724,
  nativeHeight: 2172,
  /** Asphalt between outer white lines, as a fraction of scaled image width. */
  roadSurfaceWidthRatio: 0.5,
} as const;

const NATIVE_ASPECT = ROUTE_ASSET.nativeHeight / ROUTE_ASSET.nativeWidth;

/**
 * One tile cycle at capped width so desktop does not upscale the PNG past native
 * resolution (avoids blocky stretch on wide canvases). Centered with side gutters.
 */
export function getRouteTileDisplaySize(sceneWidth: number): {
  width: number;
  height: number;
} {
  const width = Math.min(sceneWidth, ROUTE_ASSET.nativeWidth);
  const height = width * NATIVE_ASPECT;
  return { width, height };
}

export function getRoadWidthFromRoute(routeDisplayWidth: number): number {
  return routeDisplayWidth * ROUTE_ASSET.roadSurfaceWidthRatio;
}
