import { FIGURE } from '../../geometry/modelFigure'

/** Positions shared by the scenes of 「只有 Embedding 學過中文」 */

/** The original multilingual model as a small sign in the upper left corner */
export const REFERENCE_MODEL = {
  x: 64,
  y: 122,
  /** The full figure, scaled so that it lands on the sign */
  shrunkFigure: { x: 18, y: 69, scale: 0.2 },
} as const

/** Left, right and top offset of the two figures in MaskModels */
export const MODELS_PLACEMENT = {
  /** Both on top of each other: the model of the previous part */
  single: { left: 0, right: 0, y: 0, scale: 1 },
  setup: { left: -180, right: 280, y: 53, scale: 0.74 },
  result: { left: -118, right: 372, y: 44, scale: 0.74 },
} as const
export type ModelsLayout = keyof typeof MODELS_PLACEMENT

/** Centre lines of the two figures */
export function modelCenters(layout: ModelsLayout) {
  const { left, right, scale } = MODELS_PLACEMENT[layout]
  const center = (FIGURE.table.x + FIGURE.table.width / 2) * scale
  return { left: left + center, right: right + center }
}

/** Right column next to the Transformer, above the score bars */
export const SIDE = { x: 668, width: 248 } as const
