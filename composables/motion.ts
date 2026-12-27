/**
 * Default durations in milliseconds. Change the overall pace here; timings that
 * belong to one moment of one scene stay in that scene. `SceneStage` passes
 * `fade` and `move` on to CSS as `--motion-fade` and `--motion-move`.
 */
export const DURATION = {
  /** Something appears, disappears or changes colour */
  fade: 450,
  /** One value changes; default of `useTween` */
  base: 700,
  /** An object travels to a new place or size */
  move: 900,
  /** The whole composition moves (zooms, scrolling), or a long process runs */
  slow: 1200,
} as const

export type Ease = (t: number) => number

/** Slow start and end: for objects that travel */
export const easeInOut: Ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
