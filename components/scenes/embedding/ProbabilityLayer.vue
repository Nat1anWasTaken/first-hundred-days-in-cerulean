<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { FIGURE } from '../../geometry/modelFigure'
import ProbabilityBand from '../../geometry/ProbabilityBand.vue'
import Fade from '../../stage/Fade.vue'
import { SIDE } from './layout'
import { lossOf, probabilitySegments } from './softmax'

/**
 * What becomes of the score bars below: softmax turns them into one band of
 * probabilities that always adds up to 1, then the loss of the right answer.
 */
const props = defineProps<{
  scores: number[]
  maskedRows: number[]
  caption: string
  showLoss?: boolean
}>()

const LOSS_Y = 118
const BAND = { y: 212, height: 42 }
/** Bar length of a loss of 1 */
const LOSS_SCALE = 200
/** From the score bars up into the band */
const ARROW = { x: FIGURE.scoreX + FIGURE.scoreWidth / 2, from: 304, to: BAND.y + BAND.height + 10 }

const segments = computed(() => probabilitySegments(props.scores, props.maskedRows))
const lossWidth = useTween(() => lossOf(props.scores) * LOSS_SCALE, { duration: DURATION.base })
</script>

<template>
  <g>
    <Fade :show="showLoss">
      <text class="t-label muted" :x="SIDE.x" :y="LOSS_Y">loss</text>
      <rect :x="SIDE.x" :y="LOSS_Y + 12" :width="lossWidth" height="12" rx="4" fill="var(--google-ink)" />
    </Fade>
    <text class="t-label muted" :x="SIDE.x" :y="BAND.y - 12">{{ caption }}</text>
    <ProbabilityBand v-bind="SIDE" :y="BAND.y" :height="BAND.height" :segments="segments" :duration="DURATION.base" />
    <path
      :d="`M${ARROW.x} ${ARROW.from}V${ARROW.to}m-6 8l6 -8l6 8`"
      fill="none"
      stroke="var(--google-gray)"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <text class="t-label muted" :x="ARROW.x + 12" :y="(ARROW.from + ARROW.to) / 2" dominant-baseline="central">softmax</text>
  </g>
</template>
