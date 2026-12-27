<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import PinMark from '../../geometry/PinMark.vue'
import { VECTORS } from './softmax'

/**
 * The score of 「書」 as an inner product: its own vector is locked, the
 * Transformer's output can turn. Thick line = projection. Illustration.
 */
const props = defineProps<{ turnedAway: boolean }>()

const ORIGIN = { x: 676, y: 262 }
const HEAD = { length: 14, halfWidth: 6.5 }
/** Keeps the output's label inside the right margin */
const LABEL_MAX_X = 790

const at = (length: number, angle: number) => ({
  x: ORIGIN.x + length * Math.cos(angle * Math.PI / 180),
  y: ORIGIN.y - length * Math.sin(angle * Math.PI / 180),
})

function arrow(length: number, angle: number) {
  const tip = at(length, angle)
  const base = at(length - HEAD.length, angle)
  const nx = Math.sin(angle * Math.PI / 180) * HEAD.halfWidth
  const ny = Math.cos(angle * Math.PI / 180) * HEAD.halfWidth
  return {
    tip,
    base,
    head: `M${tip.x} ${tip.y}L${base.x + nx} ${base.y + ny}L${base.x - nx} ${base.y - ny}Z`,
  }
}

const { shu: shuVector, output: outputVector } = VECTORS
const shu = arrow(shuVector.length, shuVector.angle)
const angle = useTween(() => props.turnedAway ? outputVector.after : outputVector.before, { duration: DURATION.slow })
const output = computed(() => arrow(outputVector.length, angle.value))
const projection = computed(() =>
  at(outputVector.length * Math.cos((angle.value - shuVector.angle) * Math.PI / 180), shuVector.angle))
</script>

<template>
  <g stroke-linecap="round">
    <line :x1="ORIGIN.x" :y1="ORIGIN.y" :x2="shu.base.x" :y2="shu.base.y" stroke="var(--lang-zh)" stroke-width="2.5" />
    <path :d="shu.head" fill="var(--lang-zh)" />
    <line :x1="ORIGIN.x" :y1="ORIGIN.y" :x2="projection.x" :y2="projection.y" stroke="var(--lang-zh)" stroke-width="9" opacity="0.45" />
    <line :x1="output.tip.x" :y1="output.tip.y" :x2="projection.x" :y2="projection.y" stroke="var(--google-gray)" stroke-width="2" stroke-dasharray="2 6" />
    <line :x1="ORIGIN.x" :y1="ORIGIN.y" :x2="output.base.x" :y2="output.base.y" stroke="var(--google-ink)" stroke-width="2.5" />
    <path :d="output.head" fill="var(--google-ink)" />

    <text class="t-heading" :x="shu.tip.x + 10" :y="shu.tip.y - 2" dominant-baseline="central">書</text>
    <PinMark :x="shu.tip.x + 21" :y="shu.tip.y - 30" :size="22" />
    <text class="t-label" :x="Math.min(output.tip.x - 8, LABEL_MAX_X)" :y="output.tip.y - 12">Transformer 輸出</text>
  </g>
</template>
