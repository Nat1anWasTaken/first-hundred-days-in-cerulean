<script setup lang="ts">
import type { Score } from '../../data/geometry'
import type { DotRow } from './DotRangeChart.vue'
import { english, englishFromFakeFrench } from '../../data/geometry'

/** Predicting the English translation: unrelated source → correct source */
const ZH = 'var(--lang-zh)'
const FAKE_FR = 'var(--lang-fake-fr)'

function row(label: string, scores: { unrelated: Score, correct: Score }, color: string, extra: Partial<DotRow> = {}): DotRow {
  const { unrelated, correct } = scores
  return {
    label,
    points: [{ ...unrelated, color, hollow: true, labelPos: 'right' }, { ...correct, color, labelPos: 'left' }],
    connectors: [{ from: 0, to: 1, delta: `−${(unrelated.value - correct.value).toFixed(3)}` }],
    ...extra,
  }
}

const seed43 = english.frozenSeed43
const rows = [
  row('Multilingual (zh→en)', english.multilingual, ZH),
  row('Frozen (zh→en)', english.frozen, ZH, {
    highlight: true,
    sublabel: `seed 43：${seed43.unrelated.value.toFixed(3)} → ${seed43.correct.value.toFixed(3)}`,
  }),
  row('Frozen + Shuffle (zh)', english.frozenShuffle, ZH),
  row('Frozen (Fake-Fr→en)', englishFromFakeFrench.original, FAKE_FR, { highlight: true }),
  row('Frozen + Shuffle (Fr)', englishFromFakeFrench.shuffle, FAKE_FR),
]
const legend = [
  { label: '無關原文', color: 'var(--google-muted)', hollow: true },
  { label: '正確原文', color: 'var(--google-muted)' },
  { label: '中文', color: ZH },
  { label: 'Fake-French', color: FAKE_FR },
]
</script>

<template>
  <DotRangeChart title="英文譯文的誤差" :domain="[0.65, 1.25]" :ticks="[0.7, 0.8, 0.9, 1.0, 1.1, 1.2]" :rows="rows" :legend="legend" :width="530" :row-height="64" :label-width="165" />
</template>
