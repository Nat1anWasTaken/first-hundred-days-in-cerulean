<script setup lang="ts">
import { arrowPath } from './arrow'

/** Reading and predicting 「書」 use the same row of the embedding table */
const ROWS = [
  { word: 'book', color: 'var(--lang-en)' },
  { word: 'libro', color: 'var(--google-gray)' },
  { word: 'Buch', color: 'var(--google-gray)' },
  { word: 'книга', color: 'var(--google-gray)' },
  { word: '書', color: 'var(--lang-zh)', chinese: true },
  { word: '雨', color: 'var(--lang-zh)', chinese: true },
]
const TABLE = { x: 10, y: 34, width: 140, rowHeight: 24 }
const TABLE_HEIGHT = ROWS.length * TABLE.rowHeight
const MODEL = { x: 268, width: 142 }
/** Centre line of the row of 「書」 */
const SHU_Y = TABLE.y + (ROWS.findIndex(row => row.word === '書') + 0.5) * TABLE.rowHeight

/** Made-up vector entries, as opacities */
const cell = (row: number, column: number) => 0.3 + ((row * 5 + column * 3) % 7) / 10
</script>

<template>
  <svg class="dense-svg" viewBox="0 0 420 215" role="img" aria-label="讀入和預測「書」共用 Embedding 的同一列，Transformer 沒有讀過中文">
    <text class="strong" :x="TABLE.x" y="22">Embedding（讀寫共用）</text>
    <g v-for="(row, i) in ROWS" :key="row.word" :transform="`translate(${TABLE.x} ${TABLE.y + i * TABLE.rowHeight})`">
      <rect v-if="row.chinese" :width="TABLE.width" :height="TABLE.rowHeight" fill="var(--google-blue-soft)" />
      <line v-if="i > 0" :x2="TABLE.width" stroke="var(--google-border)" />
      <text :class="{ strong: row.chinese }" x="10" y="16.5">{{ row.word }}</text>
      <rect v-for="c in 5" :key="c" :x="40 + c * 16" y="6" width="13" height="12" :fill="row.color" :opacity="cell(i, c)" />
    </g>
    <rect :x="TABLE.x" :y="TABLE.y" :width="TABLE.width" :height="TABLE_HEIGHT" fill="none" stroke="var(--google-gray)" />

    <rect :x="MODEL.x" :y="TABLE.y" :width="MODEL.width" :height="TABLE_HEIGHT" rx="6" fill="var(--google-surface)" stroke="var(--google-gray)" />
    <g class="middle" :transform="`translate(${MODEL.x + MODEL.width / 2} ${TABLE.y + TABLE_HEIGHT / 2})`">
      <text class="strong" y="-5">Transformer</text>
      <text y="15">0 次讀過中文</text>
    </g>

    <g fill="none" stroke="var(--lang-zh-dark)" stroke-width="1.8">
      <path :d="arrowPath(TABLE.x + TABLE.width + 4, SHU_Y - 6, MODEL.x - 4, SHU_Y - 6)" />
      <path :d="arrowPath(MODEL.x - 4, SHU_Y + 6, TABLE.x + TABLE.width + 4, SHU_Y + 6)" />
    </g>
    <text class="middle" x="209" :y="SHU_Y - 15">讀入「書」</text>
    <text class="middle" x="209" :y="SHU_Y + 25">預測「書」</text>

    <text class="small middle" :x="TABLE.x + TABLE.width / 2" y="198" :style="{ fill: 'var(--lang-zh-dark)' }">Embedding 學過中文</text>
    <text class="small muted middle" :x="MODEL.x + MODEL.width / 2" y="198">只讀 en、es、de、ru</text>
  </svg>
</template>
