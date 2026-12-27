<script setup lang="ts">
import type { Score } from '../../../data/geometry'
import type { ChartLink, ChartPoint, ChartRow } from '../../charts/ScoreChart.vue'
import type { ModelId } from '../../../data/models'
import { computed } from 'vue'
import { chinese } from '../../../data/geometry'
import { FROZEN_MASK_NOTE } from '../../../data/models'
import { CHART, DOMAIN, formatGap, TASK } from '../../charts/layout'
import ScoreChart from '../../charts/ScoreChart.vue'
import ModelLabel from '../../geometry/ModelLabel.vue'
import PairingDiagram from '../../geometry/PairingDiagram.vue'
import Fade from '../../stage/Fade.vue'

/**
 * One trained model, four scores: original or scaled input × original or shuffled
 * pairing. The talk reads them as a table, across and down ("the left column"),
 * so they stand in two fixed columns first. Then (`asModels`) the same points
 * move onto the scale, one row per input scale, exactly like `PairingChart`
 * with the models `masked` and `maskedScaled`.
 */
export type Cell = 'original' | 'originalScaled' | 'shuffle' | 'shuffleScaled'

const props = withDefaults(defineProps<{
  show?: boolean
  cells: Cell[]
  dimmed?: Cell[]
  /** Error of the fixed embedding in a row above, for comparison */
  reference?: boolean
  /** Rows whose improvement by scaling is named */
  gaps?: ('original' | 'shuffle')[]
  /** Lines from the original pairing down to the shuffled one */
  columns?: ('unscaled' | 'scaled')[]
  /** 「書、雨、書」 next to the rows */
  pairings?: boolean
  shuffleRow?: boolean
  /** The second row still shows the original pairing it was copied from */
  shuffled?: boolean
  asModels?: boolean
}>(), { dimmed: () => [], gaps: () => [], columns: () => [] })

const { masked, maskedScaled, frozen } = chinese

/** Table layout */
const COLUMN = { unscaled: 430, scaled: 740 }
const COLUMN_NAME_Y = 156
/** Free space between a number and the next column */
const BETWEEN = { from: COLUMN.unscaled + 116, to: COLUMN.scaled - 22 }
/** Centre of 「書、雨、書」, from the left edge of the row */
const PAIRING_X = 156
const PAIRING_SCALE = 0.48

const slotY = (slot: number) => CHART.y + slot * CHART.rowGap
/** The reference takes the first row until the pairings come in */
const originalSlot = computed(() => props.reference ? 1 : 0)
const shuffleSlot = computed(() => props.shuffleRow ? 1 : 0)

const rows = computed<ChartRow[]>(() => [
  { id: 'frozen', slot: 0, show: props.reference },
  { id: 'masked', slot: originalSlot.value, show: props.reference || props.asModels },
  { id: 'maskedScaled', slot: 1, show: props.asModels },
  { id: 'original', label: '原配對', slot: 0, show: props.pairings && !props.asModels },
  { id: 'shuffle', label: 'Shuffle', slot: shuffleSlot.value, show: props.shuffleRow && !props.asModels },
])

function cell(id: Cell, score: Score, column: keyof typeof COLUMN, pairing: 'original' | 'shuffle', from?: Cell): ChartPoint {
  const slot = pairing === 'original' ? originalSlot.value : shuffleSlot.value
  return {
    id,
    score,
    from,
    row: column === 'unscaled' ? 'masked' : 'maskedScaled',
    at: props.asModels ? undefined : { x: COLUMN[column], y: slotY(slot) },
    label: props.asModels ? undefined : 'right',
    hollow: pairing === 'original',
    show: props.cells.includes(id),
    dim: props.dimmed.includes(id),
  }
}
const points = computed<ChartPoint[]>(() => [
  { id: 'frozen', row: 'frozen', score: frozen.original, at: { x: COLUMN.unscaled, y: slotY(0) }, label: 'right', hollow: true, color: 'var(--google-muted)', show: props.reference },
  cell('original', masked.original, 'unscaled', 'original'),
  cell('originalScaled', maskedScaled.original, 'scaled', 'original', 'original'),
  cell('shuffle', masked.shuffle, 'unscaled', 'shuffle'),
  cell('shuffleScaled', maskedScaled.shuffle, 'scaled', 'shuffle', 'shuffle'),
])

const links = computed<ChartLink[]>(() => [
  { from: 'original', to: 'shuffle', show: props.columns.includes('unscaled') },
  { from: 'originalScaled', to: 'shuffleScaled', show: props.columns.includes('scaled') },
])

const improvements = computed(() => [
  { id: 'original' as const, slot: originalSlot.value, before: masked.original, after: maskedScaled.original },
  { id: 'shuffle' as const, slot: shuffleSlot.value, before: masked.shuffle, after: maskedScaled.shuffle },
].map(({ id, slot, before, after }) => ({
  id,
  y: slotY(slot),
  text: `降低約 ${(before.value - after.value).toFixed(3)} BPB`,
  show: props.gaps.includes(id),
})))

/** The two lines are equally long, so each one names its distance */
const shuffleCosts = computed(() => [
  { id: 'unscaled' as const, scores: masked },
  { id: 'scaled' as const, scores: maskedScaled },
].map(({ id, scores }) => ({
  id,
  x: COLUMN[id] + 24,
  text: formatGap(scores.original, scores.shuffle),
  show: props.columns.includes(id) && !props.asModels,
})))

const columnNames = computed(() => [
  { text: '原始尺度', x: COLUMN.unscaled, show: props.cells.length > 0 && !props.asModels },
  { text: '只放大輸入', x: COLUMN.scaled, show: props.cells.includes('originalScaled') && !props.asModels },
])

const legend = computed(() => [
  { text: '原配對', hollow: true, show: props.asModels },
  { text: 'Shuffle', show: props.asModels },
])
</script>

<template>
  <Fade :show="show">
    <Fade v-for="name in columnNames" :key="name.text" :show="name.show">
      <text class="t-label" :x="name.x - 9" :y="COLUMN_NAME_Y">{{ name.text }}</text>
    </Fade>
    <Fade :show="reference">
      <line :x1="BETWEEN.from" :x2="COLUMN.scaled + 100" :y1="slotY(0)" :y2="slotY(0)" stroke="var(--google-gray)" stroke-width="1.5" stroke-dasharray="5 5" />
    </Fade>
    <ScoreChart
      :task="TASK.chinese"
      :domain="DOMAIN.chinese"
      :rows="rows"
      :points="points"
      :links="links"
      :legend="legend"
      :show-axis="asModels"
      :axis-slots="2"
    >
      <template #row="{ row }">
        <g v-if="row.label">
          <text class="t-label" dominant-baseline="central">{{ row.label }}</text>
          <PairingDiagram
            :x="PAIRING_X"
            :scale="PAIRING_SCALE"
            :pairing="row.id === 'shuffle' && shuffled ? 'shuffle' : 'original'"
          />
        </g>
        <ModelLabel v-else :model="row.id as ModelId" :note="row.id === 'frozen' ? FROZEN_MASK_NOTE : undefined" />
      </template>
    </ScoreChart>
    <Fade v-for="item in improvements" :key="item.id" :show="item.show">
      <path :d="`M${BETWEEN.from} ${item.y - 6}v12m0 -6H${BETWEEN.to}m0 -6v12`" fill="none" stroke="var(--google-ink)" stroke-width="2" />
      <text class="t-label middle" :x="(BETWEEN.from + BETWEEN.to) / 2" :y="item.y - 14">{{ item.text }}</text>
    </Fade>
    <Fade v-for="item in shuffleCosts" :key="item.id" :show="item.show">
      <text class="t-label" :x="item.x" :y="slotY(0.5)" dominant-baseline="central">{{ item.text }}</text>
    </Fade>
  </Fade>
</template>
