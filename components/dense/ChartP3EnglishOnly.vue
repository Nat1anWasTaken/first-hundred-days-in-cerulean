<script setup lang="ts">
import type { Score } from '../../data/geometry'
import type { DotRow } from './DotRangeChart.vue'
import { english } from '../../data/geometry'
import DotRangeChart from './DotRangeChart.vue'

/** Backup: unrelated vs. correct Chinese source, four-language vs. English-only Transformer */
const COLOR = 'var(--lang-en)'

const gain = (from: Score, to: Score) => `幫助 ${(from.value - to.value).toFixed(3)}`

const row = (label: string, pair: { unrelated: Score, correct: Score }, highlight = false): DotRow => ({
  label,
  highlight,
  points: [
    { ...pair.unrelated, color: COLOR, hollow: true },
    { ...pair.correct, color: COLOR },
  ],
  connectors: [{ from: 0, to: 1, delta: gain(pair.unrelated, pair.correct), deltaColor: 'var(--lang-en-dark)' }],
})

const rows = [
  row('四語 · seed 42', english.frozen),
  row('純英文 · seed 42', english.englishOnly, true),
  row('四語 · seed 43', english.frozenSeed43),
  row('純英文 · seed 43', english.englishOnlySeed43, true),
]

const legend = [
  { label: '無關中文', color: COLOR, hollow: true },
  { label: '正確原文', color: COLOR },
]
</script>

<template>
  <DotRangeChart
    title="英文預測誤差（FLORES+）"
    :domain="[0.78, 1.18]"
    :ticks="[0.8, 0.9, 1.0, 1.1]"
    :rows="rows"
    :legend="legend"
    :width="500"
    :row-height="50"
    :label-width="130"
  />
</template>
