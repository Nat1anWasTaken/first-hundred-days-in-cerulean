/** Positions shared by both labs, the midterm and their small versions in the recap */
export const HEADER_Y = 82

/** Left edges of the three technique columns; the limit in the header sits on the third */
export const COLUMN_X = [64, 350, 636] as const

/** Technique lists */
export const GRID = { nameY: 176, firstRowY: 224, rowGap: 44, noteY: 424 } as const

/** Two-row score table */
export const SCORES = { captionY: 188, firstRowY: 272, rowGap: 88, footnoteY: 436 } as const
export const secondScoreY = SCORES.firstRowY + SCORES.rowGap
