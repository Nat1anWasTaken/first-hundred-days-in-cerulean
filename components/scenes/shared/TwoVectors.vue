<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'

/**
 * 「書」 and book as two points that training may move. A moved point leaves a
 * pale copy at its original position. When both move they
 * keep their distance: what becomes of it is only asked afterwards. Illustration only. Local size 190 × 130.
 */
const props = withDefaults(defineProps<{
  x?: number
  y?: number
  shuMoved?: boolean
  bookMoved?: boolean
}>(), { x: 0, y: 0, shuMoved: false, bookMoved: false })

const SHU = { before: { x: 62, y: 44 }, after: { x: 100, y: 30 } }
const BOOK = { before: { x: 84, y: 88 }, after: { x: 140, y: 62 } }

const placement = useTween(() => [props.x, props.y], { duration: DURATION.move })
const shu = useTween(() => props.shuMoved ? SHU.after : SHU.before, { duration: 1400, delay: 500 })
const book = useTween(() => props.bookMoved ? BOOK.after : BOOK.before, { duration: 1400, delay: 500 })

const points = computed(() => [
  { label: '書', color: 'var(--lang-zh)', origin: SHU.before, at: shu.value, size: 28 },
  { label: 'book', color: 'var(--lang-en)', origin: BOOK.before, at: book.value, size: 23 },
])
</script>

<template>
  <g :transform="`translate(${placement[0]} ${placement[1]})`">
    <g v-for="point in points" :key="point.label">
      <circle :cx="point.origin.x" :cy="point.origin.y" r="8" :fill="point.color" opacity="0.25" />
      <line :x1="point.origin.x" :y1="point.origin.y" :x2="point.at.x" :y2="point.at.y" :stroke="point.color" stroke-width="2" stroke-dasharray="3 5" opacity="0.6" />
      <circle :cx="point.at.x" :cy="point.at.y" r="8" :fill="point.color" />
      <text :x="point.at.x + 16" :y="point.at.y" dominant-baseline="central" :style="{ fontSize: `${point.size}px`, fontWeight: 500 }">{{ point.label }}</text>
    </g>
  </g>
</template>
