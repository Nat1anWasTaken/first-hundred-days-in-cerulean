<script setup lang="ts">
import type { LanguageShare } from '../../data/languageShare'
import { formatShare, LANGUAGE_SHARES } from '../../data/languageShare'

/**
 * Share of Chinese in the training data of English-centric models, from most
 * to least. Common Crawl is a dataset, not a model, so it is a reference line
 * across the rows instead of a bar. Dark bars are published, light ones
 * inferred or estimated.
 */
const DOMAIN_MAX = 5
const TICKS = [0, 1, 2, 3, 4, 5]
const BAR = { x: 126, width: 340, height: 14 }
const TOP = 68
const ROW_GAP = 29

const web = LANGUAGE_SHARES.find(row => row.id === 'web')!
const rows = LANGUAGE_SHARES.filter(row => row.id !== 'web').map((row, i) => ({ ...row, y: TOP + i * ROW_GAP }))
const BOTTOM = rows[rows.length - 1].y + ROW_GAP / 2

const xOf = (share: number) => BAR.x + (share / DOMAIN_MAX) * BAR.width
const webX = xOf(web.zh)

function fill(row: LanguageShare) {
  return row.source === 'published' ? 'var(--lang-zh-dark)' : '#aecbfa'
}
</script>

<template>
  <svg class="dense-svg" viewBox="0 0 520 300" role="img" aria-label="各模型訓練資料的中文佔比：Llama 2 公開數字為 0.13%，其他模型均為推估，最高約 2%。參考線：Common Crawl 中文網頁佔 4.4%">
    <text class="strong" :x="BAR.x" y="13">模型訓練資料的中文佔比</text>
    <g class="small muted">
      <rect :x="BAR.x" y="25" width="10" height="10" fill="var(--lang-zh-dark)" />
      <text :x="BAR.x + 15" y="34">公開</text>
      <rect :x="BAR.x + 58" y="25" width="10" height="10" fill="#aecbfa" />
      <text :x="BAR.x + 73" y="34">tokenizer／推估</text>
    </g>

    <g v-for="t in TICKS" :key="t">
      <line :x1="xOf(t)" :x2="xOf(t)" :y1="TOP - 16" :y2="BOTTOM" stroke="var(--google-border)" />
      <text class="small muted middle" :x="xOf(t)" :y="BOTTOM + 16">{{ t }}%</text>
    </g>

    <g class="web">
      <text class="small middle" :x="webX" y="13">Common Crawl 網頁</text>
      <text class="strong middle value" :x="webX" y="32">{{ formatShare(web) }}</text>
      <line :x1="webX" :x2="webX" y1="40" :y2="BOTTOM" />
    </g>

    <g v-for="row in rows" :key="row.id" :transform="`translate(0 ${row.y})`">
      <text class="end" :x="BAR.x - 10" y="4.5">{{ row.name }}</text>
      <rect :x="BAR.x" :y="-BAR.height / 2" :width="Math.max(xOf(row.zh) - BAR.x, 1.5)" :height="BAR.height" :fill="fill(row)" />
      <text class="value" :x="xOf(row.zh) + 6" y="4.5">{{ formatShare(row) }}</text>
    </g>
  </svg>
</template>

<style scoped>
.dense-svg .value {
  font-variant-numeric: tabular-nums;
}

.dense-svg .web text {
  fill: var(--google-ink);
}

.web line {
  stroke: var(--google-ink);
  stroke-width: 1.5;
  stroke-dasharray: 5 4;
}
</style>
