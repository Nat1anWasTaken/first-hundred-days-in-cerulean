<script setup lang="ts">
import type { ChartPoint, ChartRow } from '../../charts/ScoreChart.vue'
import { computed } from 'vue'
import { fakeFrench, fakeFrenchFull } from '../../../data/geometry'
import { FROZEN_MASK_NOTE } from '../../../data/models'
import { CHART, DOMAIN, TASK } from '../../charts/layout'
import ScoreChart from '../../charts/ScoreChart.vue'
import ModelLabel from '../../geometry/ModelLabel.vue'
import Fade from '../../stage/Fade.vue'

/**
 * The Fake-French rows of `PairingChart`, then only the first and the third
 * model, scored over the full vocabulary with the original pairing.
 */
const props = defineProps<{
  show?: boolean
  /** Brackets show how far shuffling moves the first and the third model */
  markShuffle?: boolean
  /** Scores and the second model leave, candidates become the full vocabulary */
  fullVocabulary?: boolean
  showOverall?: boolean
  showGap?: boolean
}>()

const { frozen, masked, directionOnly } = fakeFrench

const rows = computed<ChartRow[]>(() => [
  { id: 'frozen', slot: 0 },
  { id: 'masked', slot: 1, dim: true, show: !props.fullVocabulary },
  { id: 'directionOnly', slot: props.fullVocabulary ? 1 : 2 },
])

const points = computed<ChartPoint[]>(() => {
  const pair = (row: string, scores: typeof frozen, show: boolean, dim = false): ChartPoint[] => [
    { id: `${row}-original`, row, score: scores.original, hollow: true, show, dim },
    { id: `${row}-shuffle`, row, score: scores.shuffle, from: `${row}-original`, show, dim },
  ]
  return [
    ...pair('frozen', frozen, !props.fullVocabulary),
    ...pair('masked', masked, !props.fullVocabulary, true),
    ...pair('directionOnly', directionOnly, !props.fullVocabulary),
    { id: 'overall-frozen', row: 'frozen', score: fakeFrenchFull.frozen, hollow: true, show: props.showOverall },
    { id: 'overall-direction', row: 'directionOnly', score: fakeFrenchFull.directionOnly, hollow: true, label: 'below', show: props.showOverall },
  ]
})
const links = computed(() => [
  { from: 'frozen-original', to: 'frozen-shuffle', show: !props.fullVocabulary },
  { from: 'masked-original', to: 'masked-shuffle', show: !props.fullVocabulary, dim: true },
  { from: 'directionOnly-original', to: 'directionOnly-shuffle', show: !props.fullVocabulary },
  { from: 'overall-frozen', to: 'overall-direction', show: props.showGap },
])

const gaps = computed(() => ['frozen', 'directionOnly'].map(row => ({
  from: `${row}-original`,
  to: `${row}-shuffle`,
  text: '',
  show: props.markShuffle,
})))

/** Next to the two overall scores, halfway between their rows */
const GAP = { x: 700, y: CHART.y + CHART.rowGap / 2 }
</script>

<template>
  <Fade :show="show">
    <ScoreChart
      :task="fullVocabulary ? TASK.fullVocabulary : TASK.fakeFrench"
      :domain="DOMAIN.fakeFrench"
      color="var(--lang-fake-fr)"
      :legend="[{ text: '原配對', hollow: true }, { text: 'Shuffle', show: !fullVocabulary }]"
      :rows="rows"
      :points="points"
      :links="links"
      :gaps="gaps"
      :show-axis="!fullVocabulary || showOverall"
      :axis-slots="fullVocabulary ? 2 : 3"
    >
      <template #row="{ row }">
        <ModelLabel :model="row.id as 'frozen' | 'masked' | 'directionOnly'" :note="row.id === 'frozen' ? FROZEN_MASK_NOTE : undefined" />
      </template>
    </ScoreChart>
    <Fade :show="showGap">
      <text class="t-label" :x="GAP.x" :y="GAP.y" dominant-baseline="central">相差 {{ fakeFrenchFull.difference.total.toFixed(3) }} BPB</text>
    </Fade>
  </Fade>
</template>
