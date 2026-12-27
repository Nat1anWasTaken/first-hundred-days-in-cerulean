<script setup lang="ts">
import { FRENCH_SCORED_TOKENS, FRENCH_TOKENS } from '../../../data/fakeFrench'
import { SCORED } from '../../../data/prompts'
import { FRENCH_ROW } from '../../geometry/frenchTokens'
import FrenchTokens from '../../geometry/FrenchTokens.vue'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'

/** Source sentence above, English translation below. Only the upper line is ever replaced. */
defineProps<{
  show: boolean
  language: 'zh' | 'fake-french'
  source: 'unrelated' | 'correct'
}>()

const SOURCE_Y = 32
const ENGLISH_Y = 64
const FRENCH_SCALE = 0.66
/** Puts the centre of the lower token row on the source line */
const frenchY = SOURCE_Y - (FRENCH_ROW.lowerY + FRENCH_ROW.height / 2) * FRENCH_SCALE
const FRENCH = { correct: FRENCH_SCORED_TOKENS, unrelated: FRENCH_TOKENS }
const conditions = ['unrelated', 'correct'] as const
</script>

<template>
  <Fade :show="show">
    <Fade v-for="condition in conditions" :key="condition" :show="source === condition">
      <Fade :show="language === 'zh'">
        <text class="t-body source" :x="MARGIN" :y="SOURCE_Y" dominant-baseline="central">{{ SCORED[condition] }}</text>
      </Fade>
      <Fade :show="language === 'fake-french'">
        <FrenchTokens :x="MARGIN" :y="frenchY" :scale="FRENCH_SCALE" :tokens="FRENCH[condition]" :upper="false" />
      </Fade>
    </Fade>
    <text class="t-body" :x="MARGIN" :y="ENGLISH_Y" dominant-baseline="central">{{ SCORED.english }}</text>
  </Fade>
</template>

<style scoped>
.stage-root svg .source {
  fill: var(--lang-zh-dark);
}
</style>
