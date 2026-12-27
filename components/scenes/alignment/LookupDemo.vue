<script setup lang="ts">
import { computed } from 'vue'
import { useTween } from '../../../composables/useTween'
import Fade from '../../stage/Fade.vue'
import DirectionArrow from './DirectionArrow.vue'

/**
 * Looking up book among Chinese candidates: compare directions, take the
 * closest one, check it against the dictionary. Directions are illustrative.
 */
const props = defineProps<{
  show?: boolean
  /** book's direction is laid over every candidate */
  compared?: boolean
  showFirst?: boolean
  showDictionary?: boolean
}>()

const BOOK = { word: 'book', x: 150, y: 285, angle: 32, length: 84 }
const CANDIDATES = [
  { word: '茶', angle: 118 },
  { word: '書', angle: 44 },
  { word: '雨', angle: -38 },
  { word: '窗', angle: 172 },
]
const FIRST = '書'

const LIST = { titleY: 84, x: 500, y: 142, gap: 84, arrowX: 606, arrowLength: 42, resultX: 690, dictionaryX: 790 }
const candidateY = (i: number) => LIST.y + i * LIST.gap

/** 0 = on book's own arrow, 1 = on the candidates */
const flight = useTween(() => props.compared ? 1 : 0, { duration: 1000 })
const mix = (a: number, b: number) => a + (b - a) * flight.value
const copies = computed(() => CANDIDATES.map((_, i) => ({
  x: mix(BOOK.x, LIST.arrowX),
  y: mix(BOOK.y, candidateY(i)),
  length: mix(BOOK.length, LIST.arrowLength),
})))
</script>

<template>
  <!-- Waits until the table has left -->
  <Fade :show="show" :delay="300">
    <text class="middle" :x="BOOK.x + 36" :y="BOOK.y + 48" style="font-size: 34px; font-weight: 500">{{ BOOK.word }}</text>
    <DirectionArrow v-bind="BOOK" color="var(--lang-en)" />

    <text class="t-label muted" :x="LIST.x" :y="LIST.titleY">中文候選</text>
    <Fade v-for="(candidate, i) in CANDIDATES" :key="candidate.word" :dim="showFirst && candidate.word !== FIRST">
      <text :x="LIST.x" :y="candidateY(i)" dominant-baseline="central" style="font-size: 36px; font-weight: 500">{{ candidate.word }}</text>
      <Fade :show="compared" :duration="200">
        <DirectionArrow v-bind="copies[i]" :angle="BOOK.angle" color="var(--lang-en)" />
      </Fade>
      <DirectionArrow :x="LIST.arrowX" :y="candidateY(i)" :angle="candidate.angle" :length="LIST.arrowLength" color="var(--lang-zh)" />
    </Fade>
    <Fade :dim="showFirst">
      <text :x="LIST.x + 6" :y="candidateY(CANDIDATES.length) - 8" dominant-baseline="central" style="font-size: 30px">…</text>
    </Fade>

    <g :transform="`translate(0 ${candidateY(CANDIDATES.findIndex(c => c.word === FIRST))})`">
      <Fade :show="showFirst" :delay="300">
        <text class="t-body" :x="LIST.resultX" dominant-baseline="central">第一名</text>
      </Fade>
      <Fade :show="showDictionary">
        <text class="t-body" :x="LIST.dictionaryX" y="-13" dominant-baseline="central">詞典</text>
        <text class="t-body" :x="LIST.dictionaryX" y="15" dominant-baseline="central">book → 書<tspan dx="10">✓</tspan></text>
      </Fade>
    </g>
  </Fade>
</template>
