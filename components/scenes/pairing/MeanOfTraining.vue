<script setup lang="ts">
import { useTween } from '../../../composables/useTween'
import { LANGUAGES } from '../../../data/languages'
import { POINT_MEAN } from '../../geometry/pairing'
import { SMALL_DIAGRAM } from './layout'

/** Vectors of the training languages gather into their mean, inside a small pairing diagram */
const props = defineProps<{ y: number, show: boolean, gathered: boolean }>()

/** Offsets from the mean, in the local units of PairingDiagram. They add up to zero. */
const VECTORS = [
  { language: 'en', x: -66, y: -22 },
  { language: 'en', x: 24, y: 26 },
  { language: 'es', x: 70, y: -20 },
  { language: 'es', x: -28, y: 24 },
  { language: 'de', x: -20, y: -30 },
  { language: 'de', x: 74, y: 22 },
  { language: 'ru', x: 24, y: -28 },
  { language: 'ru', x: -78, y: 28 },
] as const

const spread = useTween(() => props.gathered ? 0 : 1)
</script>

<template>
  <g
    :transform="`translate(${SMALL_DIAGRAM.x} ${y}) scale(${SMALL_DIAGRAM.scale})`"
    :style="{ opacity: show && !gathered ? 1 : 0, transition: `opacity ${gathered ? 700 : 300}ms ease-in` }"
  >
    <circle
      v-for="(vector, i) in VECTORS"
      :key="i"
      :cx="POINT_MEAN.x + vector.x * spread"
      :cy="POINT_MEAN.y + vector.y * spread"
      r="7"
      :fill="LANGUAGES[vector.language].color"
    />
  </g>
</template>
