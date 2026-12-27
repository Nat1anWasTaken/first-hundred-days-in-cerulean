<script setup lang="ts">
import { scaleBothEnds } from '../../../data/geometry'
import { BOOK_BAND } from '../../../data/probability'
import ProbabilityBand from '../../geometry/ProbabilityBand.vue'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'

/** What scaling both ends does to English: less probability, higher error */
defineProps<{ show?: boolean, scaled?: boolean }>()

const BAND = { x: 470, y: 42, width: 446, height: 50 }
const VALUE_Y = 100
const ARROW_X = 188
const AFTER_X = 226
</script>

<template>
  <Fade :show="show">
    <text :x="MARGIN" y="56">
      <tspan class="t-heading">英文原文的預測誤差</tspan>
      <tspan class="t-note muted">（BPB，越低越好）</tspan>
    </text>
    <text :x="MARGIN" :y="VALUE_Y">
      <tspan class="t-label muted">原始</tspan>
      <tspan class="value" dx="10">{{ scaleBothEnds.before.toFixed(2) }}</tspan>
    </text>
    <Fade :show="scaled">
      <path :d="`M${ARROW_X} ${VALUE_Y - 9}h22m-7 -6l7 6l-7 6`" fill="none" stroke="var(--google-muted)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <text :x="AFTER_X" :y="VALUE_Y">
        <tspan class="t-label muted">兩端放大</tspan>
        <tspan class="value" dx="10">{{ scaleBothEnds.after.toFixed(2) }}</tspan>
      </text>
    </Fade>
    <ProbabilityBand v-bind="BAND" :segments="scaled ? BOOK_BAND.scaledBothEnds : BOOK_BAND.original" />
  </Fade>
</template>

<style scoped>
.value {
  font-size: 28px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
</style>
