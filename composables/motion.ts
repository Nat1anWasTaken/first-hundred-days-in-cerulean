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

/** Slide changes, in milliseconds; played by `useSlideChange` */
export const SLIDE_CHANGE = {
  /** The old content leaves */
  leave: 200,
  /** The new content arrives, starting while the old one is still leaving */
  enter: 380,
  /** Something both slides show travels to its new place */
  morph: 700,
  /** A slide opens out of its card on the map, or closes back into it */
  door: 800,
  /** How long the old slide stays rendered; longer than all of the above */
  hold: 850,
} as const

export type Ease = (t: number) => number

/** Slow start and end: for objects that travel */
export const easeInOut: Ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
