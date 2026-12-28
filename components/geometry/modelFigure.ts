/** Geometry of `ModelFigure`, shared with scenes that attach something to it */
export const FIGURE = {
  band: { x: 330, y: 40, width: 320, height: 26 },
  transformer: { x: 330, y: 104, width: 320, height: 122 },
  table: { x: 330, y: 312, width: 320, height: 176, rows: 8, columns: 16 },
  /** Languages the table was trained on, below it; `gap` = distance to the table */
  tableBand: { gap: 6, height: 24 },
  /** Baseline of the name below the table, without and with that band */
  tableLabel: { plain: 26, belowBand: 50 },
  /** Vertical lines between table and Transformer */
  readX: 410,
  writeX: 570,
  /** Input token on the left, score bars and labels on the right */
  inputX: 176,
  scoreX: 668,
  scoreWidth: 130,
  scoreLabelX: 816,
} as const

/** Table rows with a fixed meaning */
export const ROW = { shu: 2, book: 5 } as const

export const rowCenter = (row: number) =>
  FIGURE.table.y + (row + 0.5) * FIGURE.table.height / FIGURE.table.rows

/** Rows that never occur in the four training languages; one of them is 「書」 */
export const UNSEEN_ROWS: number[] = [ROW.shu, 6]
