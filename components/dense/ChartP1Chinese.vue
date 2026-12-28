<script setup lang="ts">
import type { DotRow } from './DotRangeChart.vue'
import { chinese } from '../../data/geometry'

/** Picking the right token among Chinese candidates, under each change to the vectors */
const { multilingual, frozen, random } = chinese
const COLOR = 'var(--lang-zh)'
const MEAN = { color: 'var(--google-muted)', shape: 'diamond' } as const

const delta = (from: number, to: number) => `+${(to - from).toFixed(3)}`

const rows: DotRow[] = [
  { label: 'Multilingual', sublabel: '兩部分都讀過中文', points: [{ ...multilingual, color: COLOR }] },
  {
    label: 'Frozen',
    sublabel: '四語重練',
    highlight: true,
    points: [
      { ...frozen.original, color: COLOR, labelPos: 'left' },
      { ...frozen.shuffle, color: COLOR, hollow: true, labelPos: 'top' },
      { ...frozen.mean, ...MEAN, labelPos: 'right' },
    ],
    connectors: [{ from: 0, to: 1, delta: delta(frozen.original.value, frozen.shuffle.value) }],
  },
  {
    label: 'Random',
    sublabel: '未訓練隨機向量',
    points: [
      { ...random.original, color: COLOR, labelPos: 'left' },
      { ...random.mean, ...MEAN, labelPos: 'top' },
    ],
    connectors: [{ from: 0, to: 1, delta: delta(random.original.value, random.mean.value) }],
  },
]
const legend = [
  { label: 'Original', color: COLOR },
  { label: 'Shuffle', color: COLOR, hollow: true },
  { label: 'Mean', ...MEAN },
]
</script>

<template>
  <DotRangeChart title="中文詞內選字的誤差" :domain="[1.2, 4.8]" :ticks="[1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5]" :rows="rows" :legend="legend" :width="490" :row-height="100" :label-width="110" />
</template>
