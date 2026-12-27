import { STAGE } from '../stage/layout'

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

export const CELL = {
  width: 205,
  gap: 20,
  height: 205 * STAGE.height / STAGE.width,
} as const

const CELL_LEFT = (STAGE.width - 4 * CELL.width - 3 * CELL.gap) / 2
export const CELL_TOP = (STAGE.height - CELL.height) / 2

export const cellX = (index: number) => CELL_LEFT + index * (CELL.width + CELL.gap)
