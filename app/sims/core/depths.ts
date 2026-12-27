/** Pinching past these goes one level in or out. */
const ZOOM_IN = 0.58
const ZOOM_OUT = 1.6

export const clampDepth = (depth: number, levels: number) => Math.max(0, Math.min(levels - 1, depth))

/** The level a visitor is at after zooming: 0 is the whole, and each level goes further inside it. */
export function depthAfterZoom(zoom: number, depth: number, levels: number) {
  if (zoom < ZOOM_IN) return clampDepth(depth + 1, levels)
  if (zoom > ZOOM_OUT) return clampDepth(depth - 1, levels)
  return depth
}
