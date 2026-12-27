<script setup lang="ts">
import type { ContinuationRowId, RowStates } from './continuationRows'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { FOUR_LANGUAGES, ENGLISH_ONLY } from '../../../data/languages'
import ChartUnit from '../../charts/ChartUnit.vue'
import { GRID } from '../../charts/layout'
import EmbeddingTable from '../../geometry/EmbeddingTable.vue'
import LanguageBand from '../../geometry/LanguageBand.vue'
import ModelLabel from '../../geometry/ModelLabel.vue'
import PinMark from '../../geometry/PinMark.vue'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'
import { CONTINUATION_ROWS, NO_ROWS, TABLE_LAYOUT } from './continuationRows'

/**
 * Share of continuations identified as another language. The outlined bar is
 * the value before centering and stays; the solid bar shrinks out of it.
 */
const props = withDefaults(defineProps<{
  rows?: RowStates
  /** Row positions in units of ROW_GAP; defaults to the listed order */
  slots?: Partial<Record<ContinuationRowId, number>>
  y?: number
  axisSlots?: number
  /** Replace the labels of the two 「自訓」 rows by their shared embedding and data */
  showSources?: boolean
}>(), {
  rows: () => NO_ROWS,
  slots: () => ({}),
  y: TABLE_LAYOUT.y,
  axisSlots: TABLE_LAYOUT.slots,
  showSources: false,
})

const ROW_GAP = 78
const BAR = { x: 344, width: 496, height: 26 }
const HEADER_OFFSET = -76
const TICKS = [0, 20, 40, 60, 80, 100]
const SOURCE = { table: 88, bandX: 208, bandWidth: 116, bandHeight: 24 }

const ids = Object.keys(CONTINUATION_ROWS) as ContinuationRowId[]
const isShown = (id: ContinuationRowId) => props.rows[id] !== 'hidden'
const hasBefore = (id: ContinuationRowId) => ['before', 'after'].includes(props.rows[id])
const hasAfter = (id: ContinuationRowId) => props.rows[id] === 'after'

const placement = useTween(() => ({ y: props.y, axisSlots: props.axisSlots }), { duration: DURATION.move })
const slots = useTween(() => ids.map((id, i) => props.slots[id] ?? i), { duration: DURATION.move })
/** The solid bar starts at full length and shrinks */
const solid = useTween(
  () => ids.map(id => CONTINUATION_ROWS[id][hasAfter(id) ? 'after' : 'before']),
  { duration: 1300, delay: 200 },
)

const rows = computed(() => ids.map((id, i) => ({
  id,
  ...CONTINUATION_ROWS[id],
  y: slots.value[i] * ROW_GAP,
  solid: solid.value[i],
})))
const axisY = computed(() => (placement.value.axisSlots - GRID.below) * ROW_GAP)
const barLength = (percent: number) => percent / 100 * BAR.width
const format = (percent: number) => `${percent === 100 ? '100' : percent.toFixed(1)}%`

const hasSource = (id: ContinuationRowId) => id === 'four' || id === 'english'
const sourceRows = computed(() => rows.value.filter(row => hasSource(row.id)))
const tableY = computed(() => sourceRows.value.reduce((sum, row) => sum + row.y, 0) / 2)
const sourceCurve = (y: number) => {
  const start = MARGIN + SOURCE.table
  const end = SOURCE.bandX - 6
  const middle = (start + end) / 2
  return `M${start} ${tableY.value}C${middle} ${tableY.value} ${middle} ${y} ${end} ${y}`
}
</script>

<template>
  <g :transform="`translate(0 ${placement.y})`">
    <text :x="MARGIN" :y="HEADER_OFFSET">
      <tspan class="t-heading">續寫被判為其他語言的比例</tspan>
      <ChartUnit :show="ids.some(hasBefore)" dx="8">（%，越低越好）</ChartUnit>
    </text>
    <g :transform="`translate(706 ${HEADER_OFFSET - 6})`">
      <Fade :show="ids.some(hasBefore)">
        <rect class="before" width="20" height="13" y="-6.5" rx="3" />
        <text class="t-label" x="28" dominant-baseline="central">置中前</text>
      </Fade>
      <Fade :show="ids.some(hasAfter)">
        <rect class="after" x="108" width="20" height="13" y="-6.5" rx="3" />
        <text class="t-label" x="136" dominant-baseline="central">置中後</text>
      </Fade>
    </g>

    <g v-for="tick in TICKS" :key="tick">
      <line :x1="BAR.x + barLength(tick)" :x2="BAR.x + barLength(tick)" :y1="-ROW_GAP * 0.45" :y2="axisY" stroke="var(--stage-faint)" stroke-width="1.5" />
      <text class="t-note muted middle" :x="BAR.x + barLength(tick)" :y="axisY + 20">{{ tick }}</text>
    </g>
    <line :x1="BAR.x" :x2="BAR.x + BAR.width" :y1="axisY" :y2="axisY" stroke="var(--stage-line)" stroke-width="1.5" />

    <Fade v-for="row in rows" :key="row.id" :show="isShown(row.id)">
      <g :transform="`translate(0 ${row.y})`">
        <Fade :show="!(showSources && hasSource(row.id))">
          <ModelLabel :transform="`translate(${MARGIN} 0)`" :model="row.model" :name="row.name" :note="row.note" />
        </Fade>
        <g :transform="`translate(${BAR.x} 0)`">
          <Fade :show="hasBefore(row.id)">
            <rect class="before" :y="-BAR.height / 2" :width="barLength(row.before)" :height="BAR.height" rx="5" />
            <text class="t-value muted" :x="BAR.width + 14" dominant-baseline="central">{{ format(row.before) }}</text>
          </Fade>
          <Fade :show="hasAfter(row.id)" :duration="300">
            <rect class="after" :y="-BAR.height / 2" :width="barLength(row.solid)" :height="BAR.height" rx="5" />
          </Fade>
          <Fade :show="hasAfter(row.id)" :delay="1100">
            <text class="t-value" :x="barLength(row.after) + 12" dominant-baseline="central">{{ format(row.after) }}</text>
          </Fade>
        </g>
      </g>
    </Fade>

    <!-- One embedding, two sets of training data -->
    <Fade :show="showSources" :delay="800">
      <path v-for="row in sourceRows" :key="row.id" :d="sourceCurve(row.y)" fill="none" stroke="var(--google-gray)" stroke-width="2" />
      <EmbeddingTable :x="MARGIN" :y="tableY - SOURCE.table / 2" :width="SOURCE.table" :height="SOURCE.table" :rows="8" :columns="8" color="var(--lang-zh)" />
      <PinMark :x="MARGIN" :y="tableY - SOURCE.table / 2" :size="22" />
      <text class="t-note muted" :x="MARGIN" :y="tableY + SOURCE.table / 2 + 24">自訓 Embedding</text>
      <g v-for="row in sourceRows" :key="row.id" :transform="`translate(${SOURCE.bandX} ${row.y})`">
        <LanguageBand :y="-SOURCE.bandHeight / 2" :width="SOURCE.bandWidth" :height="SOURCE.bandHeight" :languages="row.id === 'four' ? FOUR_LANGUAGES : ENGLISH_ONLY" />
        <text class="t-note muted" y="32">{{ row.note }}</text>
      </g>
    </Fade>
  </g>
</template>

<style scoped>
.before {
  fill: white;
  stroke: var(--google-gray);
  stroke-width: 2;
}

.after {
  fill: var(--google-muted);
}
</style>
