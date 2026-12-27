<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import PinMark from '../../geometry/PinMark.vue'
import Fade from '../../stage/Fade.vue'

/**
 * Word vectors of two languages, learned separately: each group has its own
 * axes. Aligning rotates and moves both into one coordinate system. Illustration.
 */
const props = defineProps<{ aligned: boolean }>()

/** Words with the same meaning in both languages, slightly apart after aligning */
const WORDS = [
  { a: [-52, -34], b: [-44, -40] },
  { a: [-30, 26], b: [-36, 34] },
  { a: [-8, -58], b: [2, -52] },
  { a: [14, -12], b: [20, -20] },
  { a: [28, 44], b: [20, 50] },
  { a: [54, -30], b: [60, -22] },
  { a: [62, 18], b: [54, 24] },
]
const AXIS = 86
const APART = { ax: 128, ay: 158, ar: -38, bx: 268, by: 352, br: 24 }
const TOGETHER = { ax: 198, ay: 356, ar: 0, bx: 198, by: 356, br: 0 }

const pose = useTween(() => props.aligned ? TOGETHER : APART, { duration: DURATION.slow })
</script>

<template>
  <g>
    <g
      v-for="group in [
        { id: 'a' as const, x: pose.ax, y: pose.ay, r: pose.ar, color: 'var(--lang-en)' },
        { id: 'b' as const, x: pose.bx, y: pose.by, r: pose.br, color: 'var(--lang-es)' },
      ]"
      :key="group.id"
      :transform="`translate(${group.x} ${group.y}) rotate(${group.r})`"
    >
      <path :d="`M${-AXIS} 0H${AXIS}M0 ${-AXIS}V${AXIS}`" stroke="var(--stage-line)" stroke-width="2" />
      <circle v-for="(word, i) in WORDS" :key="i" :cx="word[group.id][0]" :cy="word[group.id][1]" r="7" :fill="group.color" />
    </g>
    <Fade :show="aligned" :delay="1200">
      <PinMark :x="TOGETHER.ax - AXIS" :y="TOGETHER.ay - AXIS" :size="32" />
    </Fade>
  </g>
</template>
