<script setup lang="ts">
import type { Score } from '../../data/geometry'
import type { DotRow } from './DotRangeChart.vue'
import { chinese } from '../../data/geometry'
import DotRangeChart from './DotRangeChart.vue'

/**
 * Backup: picking among Chinese candidates, original pairing vs. Mean, for
 * Frozen and the separately trained Random. Each model takes the mean of its
 * own training-language rows.
 */
const COLOR = 'var(--lang-zh)'

const cost = (from: Score, to: Score) => `+${(to.value - from.value).toFixed(3)}`

const row = (label: string, sublabel: string, pair: { original: Score, mean: Score }, highlight = false): DotRow => ({
  label,
  sublabel,
  highlight,
  points: [
    { ...pair.original, color: COLOR },
    { ...pair.mean, color: COLOR, hollow: true },
  ],
  connectors: [{ from: 0, to: 1, delta: cost(pair.original, pair.mean), deltaColor: 'var(--lang-zh-dark)' }],
})

const rows = [
  row('Frozen', '詞表凍結版', chinese.frozen),
  row('Random', '另一次重練', chinese.random, true),
]

const legend = [
  { label: '原配對', color: COLOR },
  { label: 'Mean', color: COLOR, hollow: true },
]
</script>

<template>
  <DotRangeChart
    title="中文候選內選字誤差"
    :domain="[3.3, 4.7]"
    :ticks="[3.5, 4.0, 4.5]"
    :rows="rows"
    :legend="legend"
    :width="500"
    :row-height="60"
    :label-width="110"
  />
</template>
