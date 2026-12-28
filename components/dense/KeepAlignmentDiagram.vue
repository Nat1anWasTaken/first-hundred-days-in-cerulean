<script setup lang="ts">
import PinMark from '../geometry/PinMark.vue'
import { arrowPath } from './arrow'

/**
 * The masked Unfrozen while it trains on 「book」: the embedding is unfrozen,
 * so 「book」 is updated, but the mask keeps 「書」 out of the candidates and
 * it stays where it was. Same look as BreakAlignmentDiagram. Static; angles
 * are illustrative, and the update only turns 「book」, its length is kept.
 */
const ORIGIN = { x: 40, y: 226 }
/** Counterclockwise from the x axis, in degrees */
const point = (angle: number, length: number) => {
  const radians = angle * Math.PI / 180
  return [ORIGIN.x + Math.cos(radians) * length, ORIGIN.y - Math.sin(radians) * length] as const
}

const BOOK_LENGTH = 240
const BOOK_ANGLE = { before: 30, after: 22 }
const bookBefore = point(BOOK_ANGLE.before, BOOK_LENGTH)
const bookAfter = point(BOOK_ANGLE.after, BOOK_LENGTH)
const SHU = point(42, 210)

/** Path of the update, along a circle around the origin */
const ARC_RADIUS = 200
const arcFrom = point(BOOK_ANGLE.before - 1, ARC_RADIUS)
const arcTo = point(BOOK_ANGLE.after + 1, ARC_RADIUS)
const arcNear = point(BOOK_ANGLE.after + 3, ARC_RADIUS)
const ARC = `M${arcFrom[0]} ${arcFrom[1]}A${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${arcTo[0]} ${arcTo[1]}`
const ARC_HEAD = arrowPath(...arcNear, ...arcTo, 7)

const CANDIDATES = [
  { word: 'book', width: 150, color: 'var(--lang-en)', answer: true },
  { word: 'libro', width: 70, color: 'var(--lang-es)' },
  { word: 'Buch', width: 56, color: 'var(--lang-de)' },
  { word: 'книга', width: 44, color: 'var(--lang-ru)' },
  { word: '書', width: 32, color: 'var(--lang-zh)', unseen: true },
]
const PANEL_Y = 300
const candidateY = (i: number) => PANEL_Y + 30 + i * 28
</script>

<template>
  <svg class="dense-svg keep-alignment" viewBox="0 0 400 464" role="img" aria-label="解凍 Embedding 並加回訓練遮罩：book 的向量會更新，「書」不列入候選，留在原位">
    <text class="muted" x="0" y="20">向量空間（示意）</text>

    <!-- 「book」 is updated: where it was, and where it turns to -->
    <path :d="arrowPath(ORIGIN.x, ORIGIN.y, ...bookBefore)" fill="none" stroke="var(--lang-en)" stroke-width="2" stroke-dasharray="5 4" opacity="0.45" />
    <path :d="arrowPath(ORIGIN.x, ORIGIN.y, ...bookAfter)" fill="none" stroke="var(--lang-en)" stroke-width="3" />
    <path :d="ARC" fill="none" stroke="var(--google-ink)" stroke-width="2" />
    <path :d="ARC_HEAD" fill="none" stroke="var(--google-ink)" stroke-width="2" />
    <text class="vector" :x="bookAfter[0] - 18" :y="bookAfter[1] + 30" :style="{ fill: 'var(--lang-en-dark)' }">book</text>
    <text class="note strong" :x="bookAfter[0] - 18" :y="bookAfter[1] + 52" :style="{ fill: 'var(--lang-en-dark)' }">解凍，會更新</text>

    <!-- 「書」 stays where it was -->
    <path :d="arrowPath(ORIGIN.x, ORIGIN.y, ...SHU)" fill="none" stroke="var(--lang-zh)" stroke-width="3" />
    <text class="vector" :x="SHU[0] - 28" :y="SHU[1] - 8" :style="{ fill: 'var(--lang-zh-dark)' }">書</text>
    <PinMark :x="SHU[0] + 4" :y="SHU[1] - 16" :size="20" />
    <text class="note strong" :x="SHU[0] + 22" :y="SHU[1] - 10" :style="{ fill: 'var(--lang-zh-dark)' }">留在原位</text>

    <text class="caption" x="0" y="268">「書」留在原位，book 仍會更新</text>

    <!-- The softmax while predicting 「book」, mask back on -->
    <line x1="0" x2="400" :y1="PANEL_Y - 14" :y2="PANEL_Y - 14" stroke="var(--google-border)" />
    <text class="muted" x="0" :y="PANEL_Y + 4">訓練時的 softmax 候選，正解是 book</text>
    <g v-for="(candidate, i) in CANDIDATES" :key="candidate.word" :transform="`translate(0 ${candidateY(i)})`">
      <text class="word" y="6" :style="candidate.unseen && { fill: 'var(--lang-zh-dark)' }">{{ candidate.word }}</text>
      <template v-if="candidate.unseen">
        <rect x="70" y="-10" :width="candidate.width" height="20" fill="white" stroke="var(--google-gray)" stroke-dasharray="3 2" />
        <text class="note" :x="80 + candidate.width" y="6" :style="{ fill: 'var(--lang-zh-dark)' }">遮罩加回：不列入候選，不會被更新</text>
      </template>
      <template v-else>
        <rect x="70" y="-10" :width="candidate.width" height="20" :fill="candidate.color" />
        <text v-if="candidate.answer" class="note strong" :x="80 + candidate.width" y="6">✓</text>
      </template>
    </g>
  </svg>
</template>

<style scoped>
.keep-alignment text {
  font-size: 16px;
}

.keep-alignment .vector {
  font-size: 22px;
  font-weight: 600;
}

.keep-alignment .caption {
  fill: var(--google-ink);
  font-size: 18px;
  font-weight: 600;
}

.keep-alignment .word {
  font-size: 18px;
}

.keep-alignment .note {
  font-size: 15px;
}
</style>
