import { FIGURE } from '../../geometry/modelFigure'

/** Positions shared by the scenes of 「只有 Embedding 學過中文」 */

/** Placement of a `ModelFigure` that puts one of its parts on a spot of the given centre and width */
function shrinkOnto(
  part: { x: number, y: number, width: number, height: number },
  spot: { x: number, y: number, width: number },
) {
  const scale = spot.width / part.width
  return {
    x: spot.x - (part.x + part.width / 2) * scale,
    y: spot.y - (part.y + part.height / 2) * scale,
    scale,
  }
}

/** The original multilingual model as a small sign in the upper left corner */
export const REFERENCE_MODEL = {
  x: 64,
  y: 122,
  /** The two parts of the full figure, each scaled onto its half of the sign */
  shrunkTable: shrinkOnto(FIGURE.table, { x: 82, y: 122, width: 36 }),
  shrunkTransformer: shrinkOnto(FIGURE.transformer, { x: 140, y: 122, width: 56 }),
} as const

/** Left, right and top offset of the two figures in MaskModels */
export const MODELS_PLACEMENT = {
  /** Both on top of each other: the model of the previous part */
  single: { left: 0, right: 0, y: 0, scale: 1 },
  setup: { left: -180, right: 280, y: 53, scale: 0.74 },
  /** Moves up to leave room for the scores below */
  result: { left: -180, right: 280, y: 44, scale: 0.74 },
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
