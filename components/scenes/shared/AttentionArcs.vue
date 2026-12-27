<script setup lang="ts">
import { computed } from 'vue'
import { useTween } from '../../../composables/useTween'
import { WENT } from './sentences'

/**
 * Attention lines of one head: drawn from `went` towards each target, ending
 * in a dot. When hidden they fade out; when `targets` change the ends move.
 */
const props = withDefaults(defineProps<{
  targets: number[]
  color: string
  show?: boolean
  /** Many weak lines instead of a few strong ones */
  thin?: boolean
  delay?: number
}>(), { show: true, delay: 0 })

/** Lines start and end this far above the baseline */
const BASE_Y = -30
/** Arc height grows with distance up to a limit */
const HEIGHT = { min: 26, perUnit: 0.26, max: 112 }
/** Loop of a token that looks at itself */
const LOOP = { width: 30, height: 52 }
const DOT_RADIUS = 4.5

const drawn = useTween(() => props.show ? 1 : 0, { delay: props.delay })
const ends = useTween(() => props.targets)

/** Hidden lines fade as a whole instead of being pulled back */
const progress = computed(() => props.show ? drawn.value : 1)
const dotOpacity = computed(() => Math.max(0, progress.value * 5 - 4))

const paths = computed(() => ends.value.map(arc))

function arc(end: number) {
  const distance = Math.abs(end - WENT.x)
  if (distance < 1)
    return `M ${WENT.x} ${BASE_Y} c ${-LOOP.width} ${-LOOP.height} ${LOOP.width} ${-LOOP.height} 0 0`
  const top = BASE_Y - Math.min(HEIGHT.min + distance * HEIGHT.perUnit, HEIGHT.max)
  return `M ${WENT.x} ${BASE_Y} C ${WENT.x} ${top} ${end} ${top} ${end} ${BASE_Y}`
}
</script>

<template>
  <g :style="{ opacity: show ? 1 : 0, transition: show ? 'none' : 'opacity 300ms ease' }">
    <g v-for="(path, i) in paths" v-show="progress > 0" :key="i">
      <path
        :d="path" fill="none" :stroke="color" :stroke-width="thin ? 1.25 : 2.5" :stroke-opacity="thin ? 0.6 : 1"
        pathLength="1" stroke-dasharray="1 2" :stroke-dashoffset="1 - progress"
      />
      <circle :cx="ends[i]" :cy="BASE_Y" :r="thin ? DOT_RADIUS * 0.65 : DOT_RADIUS" :fill="color" :opacity="dotOpacity" />
    </g>
  </g>
</template>
