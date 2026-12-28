<script setup lang="ts">
import { createRandom } from '../geometry/random'
import { arrowPath } from './arrow'

/** Moves the Chinese vectors as one group until both centres coincide. Illustration only. */
const ZH = { x: 84, y: 88, rx: 52, ry: 34 }
const TRAIN = { x: 290, y: 60, rx: 64, ry: 42 }
/** 「書」 relative to the centre of its group, before and after the move */
const SHU = { x: 20, y: -17 }
const BOOK = { x: 252, y: 46 }

const random = createRandom(7)
const cloud = (area: typeof ZH, count: number) => Array.from({ length: count }, () => {
  const angle = random.next() * 2 * Math.PI
  const distance = Math.sqrt(random.next()) * 0.92
  return { x: area.x + Math.cos(angle) * distance * area.rx, y: area.y + Math.sin(angle) * distance * area.ry }
})
const chinese = cloud(ZH, 32)
const training = cloud(TRAIN, 46)
</script>

<template>
  <svg class="dense-svg" viewBox="0 10 380 145" role="img" aria-label="中文向量整群平移，中心與訓練語言重合">
    <ellipse :cx="TRAIN.x" :cy="TRAIN.y" :rx="TRAIN.rx" :ry="TRAIN.ry" fill="var(--google-surface)" stroke="var(--google-border)" />
    <circle v-for="(p, i) in training" :key="i" :cx="p.x" :cy="p.y" r="2.2" fill="var(--google-gray)" opacity="0.4" />
    <ellipse :cx="ZH.x" :cy="ZH.y" :rx="ZH.rx" :ry="ZH.ry" fill="var(--google-blue-soft)" stroke="var(--lang-zh)" />
    <circle v-for="(p, i) in chinese" :key="i" :cx="p.x" :cy="p.y" r="2.2" fill="var(--lang-zh)" opacity="0.4" />
    <!-- Where the Chinese group arrives -->
    <ellipse :cx="TRAIN.x" :cy="TRAIN.y" :rx="ZH.rx" :ry="ZH.ry" fill="none" stroke="var(--lang-zh)" stroke-dasharray="4 3" />

    <path :d="arrowPath(ZH.x, ZH.y, TRAIN.x - 5, TRAIN.y + 1, 8)" fill="none" stroke="var(--lang-zh-dark)" stroke-width="2" />
    <circle :cx="ZH.x" :cy="ZH.y" r="3.5" fill="var(--lang-zh-dark)" />
    <circle :cx="TRAIN.x" :cy="TRAIN.y" r="3.5" fill="var(--google-ink)" />
    <text class="halo middle" :x="ZH.x" :y="ZH.y + 18">μ<tspan class="sub" dy="3">zh</tspan></text>
    <text class="halo middle" :x="TRAIN.x" :y="TRAIN.y + 19">μ<tspan class="sub" dy="3">train</tspan></text>
    <text class="small middle" x="182" y="65" :style="{ fill: 'var(--lang-zh-dark)' }">整群平移</text>

    <line :x1="BOOK.x" :y1="BOOK.y" :x2="TRAIN.x + SHU.x" :y2="TRAIN.y + SHU.y" stroke="var(--google-ink)" stroke-dasharray="2 2" />
    <circle :cx="ZH.x + SHU.x" :cy="ZH.y + SHU.y" r="4" fill="var(--lang-zh)" />
    <circle :cx="TRAIN.x + SHU.x" :cy="TRAIN.y + SHU.y" r="4" fill="white" stroke="var(--lang-zh)" stroke-width="2" />
    <circle :cx="BOOK.x" :cy="BOOK.y" r="4" fill="var(--lang-en)" />
    <text class="halo small" :x="ZH.x + SHU.x + 7" :y="ZH.y + SHU.y + 3">書</text>
    <text class="halo small" :x="TRAIN.x + SHU.x + 7" :y="TRAIN.y + SHU.y + 3">書</text>
    <text class="halo small middle" :x="BOOK.x + 4" :y="BOOK.y - 8">book</text>

    <text class="small middle" :x="ZH.x" y="146">中文內部距離不變</text>
    <text class="small middle" :x="TRAIN.x" y="146">書 ↔ book 距離改變</text>
    <text class="small muted middle" :x="ZH.x + 98" y="146">示意</text>
    <text class="small muted middle" :x="TRAIN.x" y="118">訓練語言</text>
  </svg>
</template>

<style scoped>
.dense-svg .sub {
  font-size: 9.5px;
}

/* Keeps lettering readable on top of the points */
.dense-svg .halo {
  paint-order: stroke;
  stroke: white;
  stroke-width: 3px;
  stroke-linejoin: round;
}
</style>
