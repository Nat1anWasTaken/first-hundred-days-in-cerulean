/**
 * Moves the camera into a small copy of the stage drawn at `origin` with `scale`.
 * 0 = normal view, 1 = the small copy fills the stage exactly.
 */
export function zoomIntoTransform(origin: { x: number, y: number }, scale: number, progress: number) {
  const zoom = (1 / scale) ** progress
  // The one point that stays where it is during the whole movement
  const fixed = { x: origin.x / (1 - scale), y: origin.y / (1 - scale) }
  return `translate(${fixed.x * (1 - zoom)} ${fixed.y * (1 - zoom)}) scale(${zoom})`
}
