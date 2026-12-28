<script setup lang="ts">
import FrenchTokens from '../geometry/FrenchTokens.vue'
import { FRENCH_ROW, FRENCH_WIDTH } from '../geometry/frenchTokens'

/**
 * One French sentence, and below it the copy with new IDs. In the upper row,
 * tokens other languages also use have the colour of that language.
 */
const LABEL_X = FRENCH_WIDTH + 18
const WIDTH = LABEL_X + 196
const HEIGHT = FRENCH_ROW.lowerY + FRENCH_ROW.height

const ROWS = [
  { y: 0, name: '原本的 Token ID', note: '有些英、西、德文也在用', fill: 'var(--google-ink)' },
  { y: FRENCH_ROW.lowerY, name: '複製出的新 Token ID', note: '只有 Fake-French 在用', fill: 'var(--lang-fake-fr)' },
]
</script>

<template>
  <svg class="fake-french" :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" aria-label="一句法文的每個 token 都複製一份，換上只有 Fake-French 使用的新 Token ID，包含英文也在用的 token">
    <FrenchTokens lit links />
    <g v-for="row in ROWS" :key="row.name" :transform="`translate(${LABEL_X} ${row.y})`">
      <text class="name" y="18" :style="{ fill: row.fill }">{{ row.name }}</text>
      <text class="note" y="40">{{ row.note }}</text>
    </g>
  </svg>
</template>

<style scoped>
.fake-french {
  display: block;
  width: 100%;
  height: auto;
}

.fake-french :deep(text) {
  fill: var(--google-ink);
  font-family: var(--deck-font-sans);
}

.fake-french :deep(.middle) {
  text-anchor: middle;
}

.fake-french :deep(.on-color) {
  fill: white;
}

.fake-french .name {
  font-size: 19px;
  font-weight: 600;
}

.fake-french .note {
  fill: var(--google-muted);
  font-size: 17px;
}
</style>
