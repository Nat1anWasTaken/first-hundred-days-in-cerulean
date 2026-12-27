import { CHART, GRID } from '../../charts/layout'

/**
 * Positions shared by the charts and the small pairing diagrams of 「配對」.
 * All `y` are centre lines in stage coordinates.
 */

/** Three models below each other, before the diagrams join */
export const MODEL_ROWS = { multilingual: CHART.y, frozen: CHART.y + CHART.rowGap, random: CHART.y + 2 * CHART.rowGap }

/** Random alone at the top; the rows above it leave through the upper edge */
export const SINGLE_ROW_Y = 96

/** Two models, each with its own diagram */
export const PAIR_ROWS = { frozen: 255, random: 402 }

/** One model, three ways of pairing. The first row equals PAIR_ROWS.frozen. */
export const PAIRING_ROWS = { original: 255, mean: 341, shuffle: 427 }

/** The model name sits this far above a row that has a diagram */
export const NAME_ABOVE = 72

/** Lower end of the scale below the diagrams */
export const AXIS_Y = 474

/** Small diagram in the label column, left of the scale */
export const SMALL_DIAGRAM = { x: 132, scale: 0.48 }
export const ROW_NAME_X = 222

/** Large diagram below the single Random row */
export const LARGE_DIAGRAM = { x: 490, y: 330, scale: 1.75 }

/** Converts a centre line into the row unit of ScoreChart */
export const slotAt = (y: number) => (y - CHART.y) / CHART.rowGap
/** Value of `axis-slots` that puts the axis at `y` */
export const axisSlotsAt = (y: number) => slotAt(y) + GRID.below
