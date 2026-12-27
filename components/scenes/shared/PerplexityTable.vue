<script setup lang="ts">
import type { ScoreRow } from '../../../data/labs'
import { MARGIN, STAGE } from '../../stage/layout'
import Fade from '../../stage/Fade.vue'
import { SCORES } from './octoberLayout'

/** Reference model above, our model below, numbers aligned on the right */
withDefaults(defineProps<{
  caption: string
  scores: ScoreRow[]
  footnote?: string
  show?: boolean
  delay?: number
}>(), { show: true, delay: 0 })

const RIGHT = STAGE.width - MARGIN
const rowY = (row: number) => SCORES.firstRowY + row * SCORES.rowGap
/** Hairline above each row, relative to its baseline */
const RULE_OFFSET = -54
</script>

<template>
  <Fade :show="show" :delay="delay">
    <text class="t-label muted" :x="MARGIN" :y="SCORES.captionY">{{ caption }}</text>
    <g v-for="(score, row) in scores" :key="score.name" :class="{ ours: score.ours }">
      <line :x1="MARGIN" :x2="RIGHT" :y1="rowY(row) + RULE_OFFSET" :y2="rowY(row) + RULE_OFFSET" stroke="var(--stage-line)" />
      <text class="t-heading name" :x="MARGIN" :y="rowY(row)">{{ score.name }}</text>
      <text class="score end" :x="RIGHT" :y="rowY(row)">{{ score.value }}</text>
    </g>
    <text v-if="footnote" class="t-note muted" :x="MARGIN" :y="SCORES.footnoteY">{{ footnote }}</text>
  </Fade>
</template>

<style scoped>
.name {
  font-weight: 500;
}

.score {
  font-size: 46px;
  font-weight: 500;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.ours .name {
  font-weight: 600;
}

.stage-root svg .ours .score {
  fill: var(--google-blue-dark);
  font-weight: 700;
}
</style>
