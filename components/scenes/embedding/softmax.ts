import type { Segment } from '../../geometry/ProbabilityBand.vue'
import { ROW, UNSEEN_ROWS } from '../../geometry/modelFigure'

/**
 * Illustrative scores for one prediction whose right answer is book, and the
 * probabilities that follow from them. Not measured.
 */
const SCORES = [0.3, 0.18, 0.5, 0.24, 0.12, 0.85, 0.36, 0.2]

export const scoresNormal = SCORES

/** The two vectors of the inner product: 「書」 is fixed, the output turns away */
export const VECTORS = {
  shu: { length: 190, angle: 8 },
  output: { length: 140, before: 36, after: 82 },
}
const cosine = (angle: number) => Math.cos((angle - VECTORS.shu.angle) * Math.PI / 180)
/** The score falls in the same proportion as the projection in the drawing */
const TURN = cosine(VECTORS.output.after) / cosine(VECTORS.output.before)
export const scoresPushedDown = SCORES.map((s, row) => row === ROW.shu ? s * TURN : s)
/** After the whole training run: every unseen row has been pushed down */
export const scoresAvoiding = SCORES.map((s, row) => UNSEEN_ROWS.includes(row) ? 0 : s)

/** Makes the differences between the drawn scores visible as probabilities */
const SHARPNESS = 4

/** softmax over the rows that take part; masked rows get nothing */
function softmax(scores: number[], maskedRows: number[]) {
  const weights = scores.map((s, row) => maskedRows.includes(row) ? 0 : Math.exp(SHARPNESS * s))
  const total = weights.reduce((sum, w) => sum + w, 0)
  return weights.map(w => w / total)
}

/** One segment per table row, in row order */
export function probabilitySegments(scores: number[], maskedRows: number[] = []): Segment[] {
  return softmax(scores, maskedRows).map((share, row) => {
    if (row === ROW.book)
      return { id: `row-${row}`, label: 'book', share, color: 'var(--lang-en)' }
    if (row === ROW.shu)
      return { id: `row-${row}`, label: '書', share, color: 'var(--lang-zh)' }
    if (UNSEEN_ROWS.includes(row))
      return { id: `row-${row}`, share, color: 'var(--lang-zh)' }
    return { id: `row-${row}`, share, color: 'var(--stage-line)' }
  })
}

/** −log of the probability of the right answer */
export const lossOf = (scores: number[]) => -Math.log(softmax(scores, [])[ROW.book])
