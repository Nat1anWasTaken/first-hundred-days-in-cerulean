import type { PairingModel } from '../shared/PairingChart.vue'
import { CHART, GRID, HEADER_GAP } from '../../charts/layout'

/** Rows of the comparison, from top to bottom. They never change places. */
export const ROW_ORDER: PairingModel[] = ['frozen', 'unmasked', 'masked']

/** Left edge of the model names, same as in the charts */
export const ROW_X = CHART.x - CHART.labelWidth
export const rowY = (slot: number) => CHART.y + slot * CHART.rowGap

/** Baseline of the heading above a chart or a column of percentages */
export const HEADER_Y = CHART.y - CHART.rowGap * GRID.above - HEADER_GAP

/** The lookup metric, as named in the write-up */
export const LOOKUP_METRIC = 'BLI P@1'

export const HIGHER_IS_BETTER = '（%，越高越好）'
export const formatRate = (rate: number) => `${rate.toFixed(1)}%`
