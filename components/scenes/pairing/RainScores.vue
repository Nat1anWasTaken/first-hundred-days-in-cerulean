<script setup lang="ts">
import type { ModelId } from '../../../data/models'
import type { ChartPoint, ChartRow } from '../../charts/ScoreChart.vue'
import { computed } from 'vue'
import { chinese } from '../../../data/geometry'
import { DOMAIN, TASK } from '../../charts/layout'
import ScoreChart from '../../charts/ScoreChart.vue'
import ModelLabel from '../../geometry/ModelLabel.vue'
import { AXIS_Y, axisSlotsAt, MODEL_ROWS, NAME_ABOVE, PAIR_ROWS, PAIRING_ROWS, SINGLE_ROW_Y, slotAt } from './layout'

/**
 * Errors when picking 「雨」 among Chinese candidates. `view` arranges the same
 * points in four ways; they travel when it changes.
 */
export type RainView = 'three-models' | 'random-only' | 'two-models' | 'one-model'
export type RainScore = 'multilingual' | 'frozen' | 'random' | 'frozen-mean' | 'random-mean' | 'frozen-shuffle'

const props = withDefaults(defineProps<{
  view: RainView
  /** Scores already revealed */
  scores: RainScore[]
  /** Models whose name is visible */
  models: ModelId[]
  /** Header and scale; the model names stay without them */
  showScale?: boolean
  /** Grey out the reference score of the full model */
  quietReference?: boolean
}>(), { showScale: true, quietReference: false })

/** How far the page moves up so that Random becomes the first row */
const LIFT = MODEL_ROWS.random - SINGLE_ROW_Y

/** Centre line of every row in the four views */
const ROW_Y: Record<RainView, Record<string, number>> = {
  'three-models': { ...MODEL_ROWS, mean: MODEL_ROWS.frozen, shuffle: MODEL_ROWS.frozen },
  'random-only': {
    multilingual: MODEL_ROWS.multilingual - LIFT,
    frozen: MODEL_ROWS.frozen - LIFT,
    random: SINGLE_ROW_Y,
    mean: MODEL_ROWS.frozen - LIFT,
    shuffle: MODEL_ROWS.frozen - LIFT,
  },
  'two-models': { multilingual: MODEL_ROWS.multilingual - LIFT, ...PAIR_ROWS, mean: PAIR_ROWS.frozen, shuffle: PAIR_ROWS.frozen },
  'one-model': { multilingual: MODEL_ROWS.multilingual - LIFT, frozen: PAIRING_ROWS.original, random: PAIR_ROWS.random, mean: PAIRING_ROWS.mean, shuffle: PAIRING_ROWS.shuffle },
}

const hasDiagrams = computed(() => props.view === 'two-models' || props.view === 'one-model')
const isWide = computed(() => !hasDiagrams.value)

const rows = computed<ChartRow[]>(() => Object.entries(ROW_Y[props.view]).map(([id, y]) => ({
  id,
  slot: slotAt(y),
  show: props.models.includes(id as ModelId),
})))

const points = computed<ChartPoint[]>(() => [
  { id: 'multilingual', row: 'multilingual', score: chinese.multilingual, color: props.quietReference ? 'var(--google-gray)' : undefined },
  { id: 'frozen', row: 'frozen', score: chinese.frozen.original },
  { id: 'random', row: 'random', score: chinese.random.original },
  { id: 'frozen-mean', row: 'mean', score: chinese.frozen.mean, from: 'frozen' },
  { id: 'random-mean', row: 'random', score: chinese.random.mean, from: 'random' },
  { id: 'frozen-shuffle', row: 'shuffle', score: chinese.frozen.shuffle, from: 'frozen' },
].map(point => ({
  ...point,
  // Once a second condition joins, the original pairing is the hollow one
  hollow: hasDiagrams.value && !point.from,
  label: point.from ? 'below' : 'above',
  show: props.scores.includes(point.id as RainScore),
})))

const links = computed(() => ['frozen', 'random'].map(id => ({
  from: id,
  to: `${id}-mean`,
  show: props.view === 'two-models' && props.scores.includes(`${id}-mean` as RainScore),
})))

const isModel = (id: string): id is 'multilingual' | 'frozen' | 'random' => id in MODEL_ROWS
</script>

<template>
  <ScoreChart
    :task="TASK.chinese"
    :domain="isWide ? DOMAIN.chineseWide : DOMAIN.chinese"
    :show-header="showScale && view !== 'random-only'"
    :show-axis="showScale && view !== 'random-only'"
    :axis-slots="view === 'three-models' ? 3 : axisSlotsAt(AXIS_Y)"
    :legend="[
      { text: '原配對', hollow: true, show: view === 'two-models' },
      { text: 'Mean', show: view === 'two-models' && scores.includes('frozen-mean') },
    ]"
    :rows="rows"
    :points="points"
    :links="links"
  >
    <template #row="{ row }">
      <g v-if="isModel(row.id)" class="name" :style="{ transform: `translateY(${hasDiagrams ? -NAME_ABOVE : 0}px)` }">
        <ModelLabel :model="row.id" />
      </g>
    </template>
  </ScoreChart>
</template>

<style scoped>
.name {
  transition: transform var(--motion-move) var(--motion-ease);
}
</style>
