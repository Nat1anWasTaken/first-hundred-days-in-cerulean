/** The horizontal time line of the opening agenda and the recap */
export const AXIS = { x: 64, y: 276, width: 852 } as const

/** A month's share of the line, 0 = left end, 1 = right end */
export interface MonthRegion {
  label: string
  from: number
  to: number
  show?: boolean
  dim?: boolean
  /** Milliseconds before the month appears, only when stepping forwards */
  delay?: number
}

export const axisX = (position: number) => AXIS.x + position * AXIS.width
