<script setup lang="ts">
import { FRENCH_ROW } from '../../geometry/frenchTokens'
import FrenchTokens from '../../geometry/FrenchTokens.vue'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'
import RainSentence from '../shared/RainSentence.vue'

/** The sentence above a pairing chart: 「今天下了一場大雨」 or the renumbered French one */
withDefaults(defineProps<{ language: 'zh' | 'fakeFrench', show?: boolean }>(), { show: true })

const SCALE = 0.72
/** Top edge of the tokens; only the lower row of `FrenchTokens` is shown */
const TOP = 36
</script>

<template>
  <g>
    <RainSentence answer :show="show && language === 'zh'" />
    <Fade :show="show && language === 'fakeFrench'">
      <FrenchTokens :x="MARGIN" :y="TOP - FRENCH_ROW.lowerY * SCALE" :scale="SCALE" :upper="false" />
    </Fade>
  </g>
</template>
