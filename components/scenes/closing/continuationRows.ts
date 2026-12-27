import type { ModelId } from '../../../data/models'
import { continuation } from '../../../data/geometry'

/** The four rows of the continuation result, in the order they are told */
export const CONTINUATION_ROWS = {
  four: { model: 'frozen', name: '自訓 Embedding', note: '四語，seed 42', ...continuation.frozen },
  fourSeed43: { model: 'frozen', name: '自訓 Embedding', note: '四語，seed 43', ...continuation.frozenSeed43 },
  qwen: { model: 'qwen', name: 'Qwen3 Embedding', note: '四語，seed 42', ...continuation.qwen },
  english: { model: 'englishOnly', name: '自訓 Embedding', note: '純英文，seed 42', ...continuation.englishOnly },
} satisfies Record<string, { model: ModelId, name: string, note: string, before: number, after: number }>

export type ContinuationRowId = keyof typeof CONTINUATION_ROWS

/** How much of a row is visible; each state includes the ones before it */
type RowState = 'hidden' | 'label' | 'before' | 'after'
export type RowStates = Record<ContinuationRowId, RowState>

export const NO_ROWS: RowStates = { four: 'hidden', fourSeed43: 'hidden', qwen: 'hidden', english: 'hidden' }

/** Chart placement: centre line of the first row, and rows the axis covers */
export const TABLE_LAYOUT = { y: 172, slots: 4 }

/** The result the talk ends on: the star field takes over from exactly this chart */
export const LAST_RESULT = {
  rows: { ...NO_ROWS, english: 'after' } as RowStates,
  slots: { english: 0 },
  y: 290,
  axisSlots: 1,
}
