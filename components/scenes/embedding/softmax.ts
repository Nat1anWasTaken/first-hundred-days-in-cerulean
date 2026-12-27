import type { Segment } from '../../geometry/ProbabilityBand.vue'
import { ROW } from '../../geometry/modelFigure'

/**
 * Illustrative scores for one prediction whose right answer is book, and the
 * probabilities that follow from them. Not measured.
 */
const SCORES = [0.3, 0.18, 0.5, 0.24, 0.12, 0.85, 0.36, 0.2]
const RAISED_SHU = 0.8

const withShu = (score: number) => SCORES.map((s, row) => row === ROW.shu ? score : s)

export const scoresNormal = SCORES
export const scoresRaised = withShu(RAISED_SHU)

/** The two vectors of the inner product: 「書」 is fixed, the output turns away */
export const VECTORS = {
  shu: { length: 190, angle: 8 },
  output: { length: 140, before: 36, after: 82 },
}
const cosine = (angle: number) => Math.cos((angle - VECTORS.shu.angle) * Math.PI / 180)
/** The score falls in the same proportion as the projection in the drawing */
export const scoresPushedDown = withShu(
  RAISED_SHU * cosine(VECTORS.output.after) / cosine(VECTORS.output.before),
)

/** Makes the differences between the drawn scores visible as probabilities */
const SHARPNESS = 4

function shares(scores: number[], maskedRows: number[]) {
  const weights = scores.map((s, row) => maskedRows.includes(row) ? 0 : Math.exp(SHARPNESS * s))
  const total = weights.reduce((sum, w) => sum + w, 0)
  const book = weights[ROW.book] / total
  const shu = weights[ROW.shu] / total
  return { book, shu, others: 1 - book - shu }
}

export function probabilitySegments(scores: number[], maskedRows: number[] = []): Segment[] {
  const { book, shu, others } = shares(scores, maskedRows)
  return [
    { id: 'book', label: 'book', share: book, color: 'var(--lang-en)' },
    { id: 'shu', label: '書', share: shu, color: 'var(--lang-zh)' },
    { id: 'others', share: others, color: 'var(--stage-line)' },
  ]
}

/** −log of the probability of the right answer */
export const lossOf = (scores: number[]) => -Math.log(shares(scores, []).book)
