<script setup lang="ts">
import Fade from '../../stage/Fade.vue'
import { CENTER } from '../../stage/layout'
import { WORD_PAIRS } from './wordPairs'

/** Inside the embedding: every row is a point, words with the same meaning lie close together */
defineProps<{
  /** Only 「書」 and book stay bright */
  focusBook: boolean
}>()

const SPREAD = { x: 3, y: 2.1 }
const AXIS = { x: 330, y: 226 }
const LABEL_GAP = 16

const pairs = WORD_PAIRS.map(({ a, b }) => ({
  id: a.text,
  words: [
    { text: a.text, x: a.x * SPREAD.x, y: a.y * SPREAD.y, color: 'var(--lang-en)', side: -1 },
    { text: b.text, x: b.x * SPREAD.x, y: b.y * SPREAD.y, color: 'var(--lang-zh)', side: 1 },
  ],
}))
</script>

<template>
  <g :transform="`translate(${CENTER.x} ${CENTER.y})`">
    <path :d="`M${-AXIS.x} 0H${AXIS.x}M0 ${-AXIS.y}V${AXIS.y}`" stroke="var(--stage-line)" stroke-width="2" />
    <Fade v-for="pair in pairs" :key="pair.id" :dim="focusBook && pair.id !== 'book'">
      <g v-for="word in pair.words" :key="word.text">
        <circle :cx="word.x" :cy="word.y" r="9" :fill="word.color" />
        <text
          class="t-heading" :class="{ end: word.side < 0 }"
          :x="word.x + word.side * LABEL_GAP" :y="word.y" dominant-baseline="central"
        >{{ word.text }}</text>
      </g>
    </Fade>
  </g>
</template>
