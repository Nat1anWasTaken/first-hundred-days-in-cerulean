<script setup lang="ts">
import type { LanguageShare } from '../../data/languageShare'
import { LANGUAGE_SHARES } from '../../data/languageShare'

/**
 * Share of Chinese on the web against the training data of English-centric
 * models. The web comes first, then the models from most to least Chinese.
 * Solid bars are measured or published, light ones inferred or estimated.
 */
const DOMAIN_MAX = 4.8
const TICKS = [0, 1, 2, 3, 4]
const BAR = { x: 126, width: 340, height: 14 }
const TOP = 52
const ROW_GAP = 28

const web = LANGUAGE_SHARES.filter(row => row.id === 'web')
const models = LANGUAGE_SHARES.filter(row => row.id !== 'web').sort((a, b) => b.zh - a.zh)
const rows = [...web, ...models].map((row, i) => ({ ...row, y: TOP + i * ROW_GAP }))
const BOTTOM = rows[rows.length - 1].y + ROW_GAP / 2

const xOf = (share: number) => BAR.x + (share / DOMAIN_MAX) * BAR.width
const isSolid = (row: LanguageShare) => row.source === 'measured' || row.source === 'published'

function fill(row: LanguageShare) {
  if (row.id === 'web')
    return 'var(--lang-zh)'
  return isSolid(row) ? 'var(--lang-zh-dark)' : '#aecbfa'
}

function label(row: LanguageShare) {
  if (row.zh < 0.05)
    return '<0.05%'
  const digits = row.source === 'published' ? 2 : 1
  return `${row.source === 'estimate' ? '~' : ''}${row.zh.toFixed(digits)}%`
}
</script>

<template>
  <svg class="dense-svg" viewBox="0 0 520 300" role="img" aria-label="中文在網路上約佔 4.4%，在英語為主的模型訓練資料裡大多低於 1%">
    <g class="small muted">
      <rect :x="BAR.x" y="10" width="10" height="10" fill="var(--lang-zh-dark)" />
      <text :x="BAR.x + 15" y="19">實測／公開</text>
      <rect :x="BAR.x + 100" y="10" width="10" height="10" fill="#aecbfa" />
      <text :x="BAR.x + 115" y="19">tokenizer／推估</text>
    </g>

    <g v-for="t in TICKS" :key="t">
      <line :x1="xOf(t)" :x2="xOf(t)" :y1="TOP - 16" :y2="BOTTOM" stroke="var(--google-border)" />
      <text class="small muted middle" :x="xOf(t)" :y="BOTTOM + 16">{{ t }}%</text>
    </g>

    <g v-for="row in rows" :key="row.id" :transform="`translate(0 ${row.y})`">
      <text class="end" :class="{ strong: row.id === 'web' }" :x="BAR.x - 10" y="4.5">{{ row.id === 'web' ? 'Common Crawl' : row.name }}</text>
      <rect :x="BAR.x" :y="-BAR.height / 2" :width="Math.max(xOf(row.zh) - BAR.x, 1.5)" :height="BAR.height" :fill="fill(row)" />
      <text class="value" :class="{ strong: row.id === 'web' }" :x="xOf(row.zh) + 6" y="4.5">{{ label(row) }}</text>
    </g>
  </svg>
</template>

<style scoped>
.dense-svg .value {
  font-variant-numeric: tabular-nums;
}
</style>
