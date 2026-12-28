<script setup lang="ts">
import { arrowPath } from './arrow'

/**
 * Looking up 「book」 among the Chinese rows: candidates ranked by how close
 * their direction is. Angles are illustrative; the cosines are those of the
 * drawn angles. The measured score uses CSLS, which builds on the cosine.
 */
const ORIGIN = { x: 100, y: 196 }
const point = (angle: number, length: number) => {
  const radians = angle * Math.PI / 180
  return [ORIGIN.x + Math.cos(radians) * length, ORIGIN.y - Math.sin(radians) * length] as const
}

const BOOK_ANGLE = 30
const BOOK = point(BOOK_ANGLE, 170)
const CANDIDATES = [
  { word: '書', angle: 42, length: 160, color: 'var(--lang-zh)', answer: true },
  { word: '雨', angle: 80, length: 140, color: 'var(--google-gray)' },
  { word: '貓', angle: 118, length: 120, color: 'var(--google-gray)' },
].map(candidate => ({
  ...candidate,
  end: point(candidate.angle, candidate.length),
  cosine: Math.cos((candidate.angle - BOOK_ANGLE) * Math.PI / 180),
}))

/** The angle between 「book」 and 「書」 */
const THETA_RADIUS = 56
const thetaFrom = point(BOOK_ANGLE, THETA_RADIUS)
const thetaTo = point(CANDIDATES[0].angle, THETA_RADIUS)
const thetaLabel = point((BOOK_ANGLE + CANDIDATES[0].angle) / 2, THETA_RADIUS + 14)

const RANK_X = 280
</script>

<template>
  <svg class="dense-svg cosine-lookup" viewBox="0 0 440 236" role="img" aria-label="拿 book 的向量和每個中文候選算 cosine，方向最接近的「書」排第一">
    <g v-for="candidate in CANDIDATES" :key="candidate.word">
      <path :d="arrowPath(ORIGIN.x, ORIGIN.y, ...candidate.end)" fill="none" :stroke="candidate.color" stroke-width="2.5" />
      <text class="vector end" :x="candidate.end[0] - 6" :y="candidate.end[1] - 4" :style="candidate.answer && { fill: 'var(--lang-zh-dark)' }">{{ candidate.word }}</text>
    </g>
    <path :d="arrowPath(ORIGIN.x, ORIGIN.y, ...BOOK)" fill="none" stroke="var(--lang-en)" stroke-width="3" />
    <text class="vector" :x="BOOK[0] - 44" :y="BOOK[1] + 52" :style="{ fill: 'var(--lang-en-dark)' }">book</text>
    <path :d="`M${thetaFrom[0]} ${thetaFrom[1]}A${THETA_RADIUS} ${THETA_RADIUS} 0 0 0 ${thetaTo[0]} ${thetaTo[1]}`" fill="none" stroke="var(--google-ink)" stroke-width="1.5" />
    <text class="theta middle" :x="thetaLabel[0]" :y="thetaLabel[1] + 5">θ</text>

    <text class="muted" :x="RANK_X" y="20">和 book 的 cosine</text>
    <g v-for="(candidate, i) in CANDIDATES" :key="candidate.word" :transform="`translate(${RANK_X} ${54 + i * 32})`">
      <text class="rank">{{ i + 1 }}. <tspan :style="candidate.answer && { fill: 'var(--lang-zh-dark)', fontWeight: 600 }">{{ candidate.word }}</tspan></text>
      <text class="rank end" x="104">{{ candidate.cosine.toFixed(2) }}</text>
    </g>
    <text class="answer" :x="RANK_X" y="166">第 1 名 = 詞典翻譯 ✓</text>
    <text class="small muted" :x="RANK_X" y="190">角度、數值皆示意</text>
  </svg>
</template>

<style scoped>
.cosine-lookup text {
  font-size: 16px;
}

.cosine-lookup .vector {
  font-size: 20px;
  font-weight: 600;
}

.cosine-lookup .theta {
  font-size: 16px;
  font-style: italic;
}

.cosine-lookup .rank {
  font-size: 18px;
}

.cosine-lookup .answer {
  fill: var(--lang-zh-dark);
  font-size: 15px;
  font-weight: 600;
}

.cosine-lookup .small {
  font-size: 12px;
}
</style>
