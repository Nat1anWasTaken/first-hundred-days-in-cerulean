<script setup lang="ts">
import type { Score } from '../../data/geometry'
import type { DotRow } from './DotRangeChart.vue'
import { chinese, english } from '../../data/geometry'
import DotRangeChart from './DotRangeChart.vue'

/** Slide 13: own embedding vs. Qwen3's, reading Chinese for English and picking within Chinese */
const EN = 'var(--lang-en)'
const ZH = 'var(--lang-zh)'

const signed = (from: Score, to: Score) => {
  const d = to.value - from.value
  return `${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(3)}`
}

const readingRow = (label: string, pair: { unrelated: Score, correct: Score }, highlight = false): DotRow => ({
  label,
  highlight,
  points: [
    { ...pair.unrelated, color: EN, hollow: true },
    { ...pair.correct, color: EN },
  ],
  connectors: [{ from: 0, to: 1, delta: signed(pair.unrelated, pair.correct), deltaColor: 'var(--lang-en-dark)' }],
})

const withinChinese = (label: string, pair: { original: Score, shuffle: Score }, highlight = false): DotRow => ({
  label,
  highlight,
  points: [
    { ...pair.original, color: ZH },
    { ...pair.shuffle, color: ZH, hollow: true, shape: 'diamond' },
  ],
  connectors: [{ from: 0, to: 1, delta: signed(pair.original, pair.shuffle), deltaColor: 'var(--lang-zh-dark)' }],
})

const englishRows = [
  readingRow('自訓表', english.frozen),
  readingRow('Qwen3', english.qwen, true),
]
const chineseRows = [
  withinChinese('自訓表', chinese.frozen),
  withinChinese('Qwen3', chinese.qwen, true),
]
</script>

<template>
  <div class="chart-p4-qwen">
    <DotRangeChart
      title="zh→en（無關中文 ○ → 正確原文 ●）"
      :domain="[0.80, 1.18]"
      :ticks="[0.8, 0.9, 1.0, 1.1]"
      :rows="englishRows"
      :width="500"
      :row-height="42"
      :label-width="90"
    />
    <DotRangeChart
      title="中文詞內選字（Original ● → Shuffle ◇）"
      :domain="[3.4, 5.1]"
      :ticks="[3.5, 4.0, 4.5, 5.0]"
      :rows="chineseRows"
      :width="500"
      :row-height="42"
      :label-width="90"
    />
  </div>
</template>

<style scoped>
.chart-p4-qwen {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
</style>
