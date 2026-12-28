import type { TimelineId } from '../../../data/timeline'
import type { MonthRegion } from './timeAxis'
import { TIMELINE } from '../../../data/timeline'
import { AXIS } from './timeAxis'

/**
 * Everything horizontal, in stage units: first while the line only reaches the
 * midterm, then with room for November and December. Stops alternate above and
 * below, so a text has the space up to the next stop but one.
 */
const FIRST_HALF = {
  stops: { start: 64, lab1: 158, lab2: 252, lab3: 346, lab4: 440, lab5: 534, midterm: 628 },
  october: 379,
  end: 686,
}
const WHOLE_SEMESTER = {
  stops: { start: 64, lab1: 145, lab2: 226, lab3: 307, lab4: 388, lab5: 467, midterm: 545, lab6: 612, lab7: 706, lab8: 794 },
  october: 335,
  november: 572,
  december: 781,
}

/**
 * The research question of November, between Lab 7 and Lab 8. Its text stands
 * above those of its neighbours, so the leader passes between them.
 */
export const GEOMETRY_STOP = { x: 762, titleY: 104, radius: 5, grownRadius: 16 } as const

/** Text block of a stop, measured from the axis */
export const STOP = {
  leader: 38,
  /** Axis to the nearest baseline: below the line, above the line */
  below: 60,
  above: 48,
  /** Baseline distances inside the block */
  labelToTitle: 24,
  titleLine: 22,
  titleToWork: 23,
  workLine: 19,
  titleSize: 18,
} as const

export type StopId = TimelineId

/** Opacity of a stop */
export const BRIGHTNESS = { lit: 1, passed: 0.5, waiting: 0.22, hidden: 0 } as const

export const isAbove = (order: number) => order % 2 === 1

export function stopPositions(wholeSemester: boolean) {
  const stops: Record<StopId, number> = wholeSemester
    ? WHOLE_SEMESTER.stops
    : { ...WHOLE_SEMESTER.stops, ...FIRST_HALF.stops }
  return TIMELINE.map(node => stops[node.id])
}

/** Baselines of label, title lines and work lines */
export function stopBaselines(order: number) {
  const { title, work } = TIMELINE[order]
  const titleY = title.map((_, i) => STOP.labelToTitle + i * STOP.titleLine)
  const workStart = titleY[titleY.length - 1] + STOP.titleToWork
  const workY = work.map((_, i) => workStart + i * STOP.workLine)
  const last = workY.length ? workY[workY.length - 1] : titleY[titleY.length - 1]
  const labelY = isAbove(order) ? AXIS.y - STOP.above - last : AXIS.y + STOP.below
  return { label: labelY, title: titleY.map(y => labelY + y), work: workY.map(y => labelY + y) }
}

const share = (x: number) => (x - AXIS.x) / AXIS.width

export const axisExtent = (wholeSemester: boolean) => wholeSemester ? 1 : share(FIRST_HALF.end)

export function timelineMonths(wholeSemester: boolean): MonthRegion[] {
  const end = axisExtent(wholeSemester)
  const october = share(wholeSemester ? WHOLE_SEMESTER.october : FIRST_HALF.october)
  // Until they are shown, the later months wait at the end of the line
  const november = wholeSemester ? share(WHOLE_SEMESTER.november) : end
  const december = wholeSemester ? share(WHOLE_SEMESTER.december) : end
  return [
    { label: '九月', from: 0, to: october },
    { label: '十月', from: october, to: november },
    { label: '十一月', from: november, to: december, show: wholeSemester, delay: 450 },
    { label: '十二月', from: december, to: end, show: wholeSemester, delay: 650 },
  ]
}
