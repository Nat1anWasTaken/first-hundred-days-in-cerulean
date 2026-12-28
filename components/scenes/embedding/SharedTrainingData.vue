<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES, LOCKED_SHARE } from '../../../data/languages'
import LanguageBand from '../../geometry/LanguageBand.vue'
import { FIGURE } from '../../geometry/modelFigure'
import Fade from '../../stage/Fade.vue'
import { modelCenters } from './layout'

/** The training data of the previous model, then the same data feeding two models */
const props = defineProps<{ show?: boolean, split?: boolean }>()

const { band, transformer } = FIGURE
const middle = band.x + band.width / 2

const TRUNK_TOP = band.y + band.height + 6
const ARM_Y = 92
const SINGLE_TIP = transformer.y - 8
const SPLIT_TIP = 122

const shape = useTween(() => {
  const { left, right } = modelCenters(props.split ? 'setup' : 'single')
  return { x: (left + right) / 2, left, right, tip: props.split ? SPLIT_TIP : SINGLE_TIP }
}, { duration: DURATION.move })
const arrow = computed(() => {
  const { x, left, right, tip } = shape.value
  const head = `V${tip}m-6 -8l6 8l6 -8`
  return `M${x} ${TRUNK_TOP}V${ARM_Y}M${left} ${ARM_Y}H${right}M${left} ${ARM_Y}${head}M${right} ${ARM_Y}${head}`
})
</script>

<template>
  <Fade :show="show">
    <g :transform="`translate(${shape.x - middle} 0)`">
      <LanguageBand v-bind="band" :languages="FOUR_LANGUAGES" :locked-share="LOCKED_SHARE" />
      <Fade v-for="amount in [TRAINING.amount, TRAINING.smallAmount]" :key="amount" :show="split === (amount === TRAINING.smallAmount)">
        <text
          class="t-label muted"
          :x="band.x + band.width + 14"
          :y="band.y + band.height / 2"
          dominant-baseline="central"
        >{{ amount }}</text>
      </Fade>
    </g>
    <path :d="arrow" fill="none" stroke="var(--google-gray)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  </Fade>
</template>
