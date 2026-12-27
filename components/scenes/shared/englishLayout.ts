import { FIGURE } from '../../geometry/modelFigure'

/**
 * Placement shared by the two English comparisons (③ English-only data and
 * ④ Qwen3's embedding), so both show the prompt and the scores the same way.
 */

/** Centre lines of the two chart rows; the model signs wait there beforehand */
export const CHART_Y = 270
export const ROW_GAP = 92
export const SIGN_X = 64
/** Left end of the scale; leaves room for the longest model name */
export const CHART_X = 354
export const CHART_WIDTH = 536
export const ROW_Y = [CHART_Y, CHART_Y + ROW_GAP] as const

/** x = centre, y = top edge (see PromptExample) */
export const PROMPT: Record<'beside' | 'top', { x: number, y: number, scale: number }> = {
  /** Whole prompt, to the right of the model signs */
  beside: { x: 690, y: 146, scale: 0.9 },
  /** Only the scored pair, above the chart; the hidden demonstrations reach off the slide */
  top: { x: 289, y: -187, scale: 0.9 },
}

interface Box { x: number, y: number, width: number, height: number }

/** Where the parts of a drawn model are */
export interface PartsLayout {
  /** `pin` = size of the lock on the corner */
  table: Box & { pin: number }
  /** Placement of the ModelFigure that draws the Transformer */
  transformer: { x: number, y: number, scale: number }
  band: Box
}

/** The parts, shrunk onto a ModelGlyph at (x, y): both end up congruent */
export function signLayout(x: number, y: number): PartsLayout {
  const scale = 56 / FIGURE.transformer.width
  return {
    table: { x, y: y - 18, width: 36, height: 36, pin: 19 },
    transformer: { x: x + 48 - FIGURE.transformer.x * scale, y: y - 11 - FIGURE.transformer.y * scale, scale },
    band: { x: x + 54, y: y + 4, width: 44, height: 7 },
  }
}
