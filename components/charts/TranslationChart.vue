<script setup lang="ts">
import type { Score } from '../../data/geometry'
import type { ChartRow } from './ScoreChart.vue'
import { computed } from 'vue'
import { DOMAIN, TASK } from './layout'
import ScoreChart from './ScoreChart.vue'

/**
 * Errors on the English translation: hollow after an unrelated source sentence,
 * solid after the correct one, which moves out of the hollow point. Placement
 * props of ScoreChart (`x`, `y`, `axis-slots`, `show-axis`, …) are passed on.
 */
interface TranslationSeries {
  id: string
  scores: { unrelated: Score, correct: Score }
  /** Defaults to a row with the same id */
  row?: string
}

const props = withDefaults(defineProps<{
  series: TranslationSeries[]
  /** Visible points: `<series id>-unrelated`, `<series id>-correct` */
  shown: string[]
  /** Defaults to one row per series */
  rows?: ChartRow[]
  unrelatedName?: string
}>(), { rows: undefined, unrelatedName: '無關中文' })

const isShown = (id: string) => props.shown.includes(id)

const rows = computed<ChartRow[]>(() => props.rows ?? props.series.map(({ id }) => ({ id })))
const points = computed(() => props.series.flatMap(({ id, row = id, scores }) => [
  { id: `${id}-unrelated`, row, score: scores.unrelated, hollow: true, show: isShown(`${id}-unrelated`) },
  { id: `${id}-correct`, row, score: scores.correct, from: `${id}-unrelated`, show: isShown(`${id}-correct`) },
]))
const links = computed(() => props.series.map(({ id }) => ({
  from: `${id}-unrelated`,
  to: `${id}-correct`,
  show: isShown(`${id}-correct`),
})))
</script>

<template>
  <ScoreChart
    :task="TASK.english"
    :domain="DOMAIN.english"
    :tick-step="0.1"
    color="var(--lang-en)"
    :legend="[{ text: unrelatedName, hollow: true }, { text: '正確原文' }]"
    :rows="rows"
    :points="points"
    :links="links"
  >
    <template v-if="$slots.row" #row="{ row }">
      <slot name="row" :row="row" />
    </template>
  </ScoreChart>
</template>
