<script setup lang="ts">
import type { Score } from '../../data/geometry'
import type { DotRow } from './DotRangeChart.vue'
import { chinese, fakeFrench } from '../../data/geometry'

/** Shuffling when training may only turn the vectors: original pairing → shuffled */
const ZH = 'var(--lang-zh)'
const FAKE_FR = 'var(--lang-fake-fr)'

function row(label: string, scores: { original: Score, shuffle: Score }, color: string, extra: Partial<DotRow> = {}): DotRow {
  const { original, shuffle } = scores
  return {
    label,
    points: [{ ...original, color, labelPos: 'left' }, { ...shuffle, color, hollow: true, labelPos: 'right' }],
    connectors: [{ from: 0, to: 1, delta: `+${(shuffle.value - original.value).toFixed(3)}` }],
    ...extra,
  }
}

const rows = [
  row('Frozen (zh)', chinese.frozen, ZH),
  row('Direction-only (zh)', chinese.directionOnly, ZH, { highlight: true }),
  row('Frozen (Fr)', fakeFrench.frozen, FAKE_FR),
  row('Direction-only (Fr)', fakeFrench.directionOnly, FAKE_FR, { highlight: true }),
]
const legend = [
  { label: '原配對', color: 'var(--google-muted)' },
  { label: 'Shuffle', color: 'var(--google-muted)', hollow: true },
  { label: '中文', color: ZH },
  { label: 'Fake-French', color: FAKE_FR },
]
</script>

<template>
  <DotRangeChart title="詞內選字的誤差" :domain="[2.9, 4.7]" :ticks="[3.0, 3.5, 4.0, 4.5]" :rows="rows" :legend="legend" :width="500" :row-height="64" :label-width="165" />
</template>
