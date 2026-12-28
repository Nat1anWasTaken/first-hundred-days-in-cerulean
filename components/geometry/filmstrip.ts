/**
 * The four summary pictures between the parts of the November story. Each one
 * is drawn at full size here; the filmstrip only moves the camera. A scene that
 * ends on one of these pictures must place it exactly like this.
 */
export const FILM_PICTURES = {
  /** ① Shuffled 「書、雨、書」 */
  pairing: { x: 490, y: 276, scale: 2.1 },
  /** ② Same direction, different length */
  arrows: { x: 200, y: 430, scale: 1.35, bookLength: 400, bookAngle: 22, shuLength: 150, shuAngle: 50, labelScale: 1.9 },
  /** ③ Two bands of equal length from the same embedding */
  bands: { x: 400, width: 500, height: 84, fourY: 130, englishY: 337, tableX: 90, tableY: 176, tableSize: 200 },
  /** ④ Both centres coincide */
  centering: { panX: -160, panY: 50, labelScale: 2.1 },
} as const

/** The question each part asks, set below its picture in these two lines */
export const FILM_QUESTIONS = {
  1: ['只有 Embedding 學過中文，', '模型還能用上中文嗎？'],
  2: ['模型用得上中文，', '靠的是跟英文對齊嗎？'],
  3: ['Transformer 只讀英文，', '還能用上中文嗎？'],
  4: ['借用現成模型的 Embedding', '也用得上中文嗎？'],
} as const

export type FilmPart = keyof typeof FILM_QUESTIONS
export const FILM_PARTS: FilmPart[] = [1, 2, 3, 4]

/** Four pictures need a little more room than the margin of the slides leaves */
export const FILM_MARGIN = 50
export const FILM_GAP = 20
