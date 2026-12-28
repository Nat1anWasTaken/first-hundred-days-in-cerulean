<script setup lang="ts">
import { PRIOR_BASELINE, PRIOR_GROUPS, PRIOR_QA } from '../../data/priorWork'

/** Question answering (XQuAD) in the earlier paper */
const ROWS = PRIOR_GROUPS.map((group, i) => ({ ...group, value: PRIOR_QA.values[i] }))
const TICKS = [0, 25, 50, 75, 100]
/** As wide as the text of a dense slide, so the lettering keeps its size */
const FULL = 884
const X = 250
const WIDTH = FULL - X - 12
const TOP = 26
const ROW = 46
const BOTTOM = TOP + ROWS.length * ROW

const xOf = (value: number) => X + value / 100 * WIDTH
</script>

<template>
  <svg class="dense-svg" :viewBox="`0 0 ${FULL} ${BOTTOM + 22}`" role="img" :aria-label="`XQuAD 問答的 F1，10 種語言平均，越高越好：多語 BERT ${PRIOR_QA.baseline.toFixed(1)}，重新學的 Embedding ${PRIOR_QA.values[0].toFixed(1)}，事後對齊的詞向量 ${PRIOR_QA.values[1].toFixed(1)}`">
    <g v-for="tick in TICKS" :key="tick">
      <line :x1="xOf(tick)" :x2="xOf(tick)" :y1="TOP" :y2="BOTTOM" stroke="var(--google-border)" />
      <text class="small muted middle" :x="xOf(tick)" :y="BOTTOM + 16">{{ tick }}</text>
    </g>

    <g v-for="(row, i) in ROWS" :key="row.label" :transform="`translate(0 ${TOP + (i + 0.5) * ROW})`">
      <text class="strong" x="0" y="-3">{{ row.label }}</text>
      <text class="small muted" x="0" y="14">{{ row.sublabel }}</text>
      <rect :x="X" y="-14" :width="xOf(row.value) - X" height="28" :fill="row.color" />
      <text class="strong value end" :x="xOf(row.value) - 8" y="4.5">{{ row.value.toFixed(1) }}</text>
    </g>

    <line class="baseline" :x1="xOf(PRIOR_QA.baseline)" :x2="xOf(PRIOR_QA.baseline)" :y1="TOP - 8" :y2="BOTTOM" />
    <text class="small middle" :x="xOf(PRIOR_QA.baseline)" :y="TOP - 14">
      {{ PRIOR_BASELINE.label }} {{ PRIOR_QA.baseline.toFixed(1) }}
      <tspan class="muted">（{{ PRIOR_BASELINE.sublabel }}）</tspan>
    </text>
  </svg>
</template>

<style scoped>
.dense-svg .value {
  fill: white;
}

.dense-svg .baseline {
  stroke: var(--google-ink);
  stroke-width: 1.5;
  stroke-dasharray: 5 3;
}
</style>
