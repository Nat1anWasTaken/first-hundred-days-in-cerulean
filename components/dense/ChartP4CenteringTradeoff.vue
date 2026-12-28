<script setup lang="ts">
import type { Score } from '../../data/geometry'
import type { DotRow } from './DotRangeChart.vue'
import { english } from '../../data/geometry'
import DotRangeChart from './DotRangeChart.vue'

/** Slide 14: zh→en with the own embedding, before and after mean-centering */
const COLOR = 'var(--lang-en)'

const drop = (from: Score, to: Score) => `−${(from.value - to.value).toFixed(3)}`

const row = (label: string, sublabel: string, pair: { unrelated: Score, correct: Score }, highlight = false): DotRow => ({
  label,
  sublabel,
  highlight,
  points: [
    { ...pair.unrelated, color: COLOR, hollow: true },
    { ...pair.correct, color: COLOR },
  ],
  connectors: [{ from: 0, to: 1, delta: drop(pair.unrelated, pair.correct), deltaColor: 'var(--lang-en-dark)' }],
})

const rows = [
  row('置中前', 'Frozen', english.frozen),
  row('置中後', 'Centered', english.frozenCentered, true),
]

const legend = [
  { label: '無關中文', color: COLOR, hollow: true },
  { label: '正確原文', color: COLOR },
]
</script>

<template>
  <DotRangeChart
    :domain="[0.80, 1.20]"
    :ticks="[0.8, 0.9, 1.0, 1.1, 1.2]"
    :rows="rows"
    :legend="legend"
    :width="420"
    :row-height="50"
    :label-width="80"
  />
</template>
