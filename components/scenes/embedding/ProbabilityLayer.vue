<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import ProbabilityBand from '../../geometry/ProbabilityBand.vue'
import Fade from '../../stage/Fade.vue'
import { SIDE } from './layout'
import { lossOf, probabilitySegments } from './softmax'

/** What becomes of the scores: probabilities of constant total length, then the loss */
const props = defineProps<{
  scores: number[]
  maskedRows: number[]
  showLoss: boolean
}>()

const LOSS_Y = 118
const BAND = { y: 212, height: 42 }
/** Bar length of a loss of 1 */
const LOSS_SCALE = 200

const segments = computed(() => probabilitySegments(props.scores, props.maskedRows))
const lossWidth = useTween(() => lossOf(props.scores) * LOSS_SCALE, { duration: DURATION.base })
</script>

<template>
  <g>
    <Fade :show="showLoss">
      <text class="t-label muted" :x="SIDE.x" :y="LOSS_Y">loss</text>
      <rect :x="SIDE.x" :y="LOSS_Y + 12" :width="lossWidth" height="12" rx="4" fill="var(--google-ink)" />
    </Fade>
    <text class="t-label muted" :x="SIDE.x" :y="BAND.y - 12">機率</text>
    <ProbabilityBand v-bind="SIDE" :y="BAND.y" :height="BAND.height" :segments="segments" :duration="DURATION.base" />
  </g>
</template>
