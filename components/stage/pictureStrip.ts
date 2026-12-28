import { MARGIN, STAGE } from './layout'

/** One picture of a strip and the text below it */
export interface StripCell {
  /** Set by hand in one or two lines */
  lines: readonly string[]
  /** In lighter type below the lines */
  note?: string
}

/** Baseline of the first line below the picture, and distance to the next */
export const CAPTION = { offset: 32, lineHeight: 24 } as const
/** Baseline of the heading above the pictures */
export const HEADING_OFFSET = 44

/** Cells of equal size, side by side; pictures and captions are centred together */
export function stripLayout(count: number, margin: number = MARGIN, gap = 28) {
  const width = (STAGE.width - 2 * margin - (count - 1) * gap) / count
  const height = width * STAGE.height / STAGE.width
  const top = (STAGE.height - height - CAPTION.offset - CAPTION.lineHeight) / 2
  return {
    width,
    height,
    /** Top left corner of a cell, counted from 1 */
    position: (part: number) => ({ x: margin + (part - 1) * (width + gap), y: top }),
  }
}
