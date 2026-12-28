<script setup lang="ts">
import { PRIOR_BASELINE, PRIOR_CLASSIFICATION, PRIOR_GROUPS } from '../../data/priorWork'

/** The three classification tasks of the earlier paper; rows and baseline as in `ChartPriorWork` */
const TICKS = [0, 50, 100]
const FULL = 884
const X = 250
const PANEL = { width: 186, gap: 32 }
const TOP = 60
const ROW = 46
const BOTTOM = TOP + PRIOR_GROUPS.length * ROW

const PANELS = PRIOR_CLASSIFICATION.map((task, i) => ({ ...task, x: X + i * (PANEL.width + PANEL.gap) }))
const widthOf = (value: number) => value / 100 * PANEL.width
</script>

<template>
  <svg class="dense-svg" :viewBox="`0 0 ${FULL} ${BOTTOM + 22}`" role="img" :aria-label="`三個分類任務的準確率，越高越好，虛線為${PRIOR_BASELINE.label}：文件分類各組差不多，推論則是事後對齊的詞向量明顯較低`">
    <g v-for="(group, i) in PRIOR_GROUPS" :key="group.label" :transform="`translate(0 ${TOP + (i + 0.5) * ROW})`">
      <text class="strong" x="0" y="-3">{{ group.label }}</text>
      <text class="small muted" x="0" y="14">{{ group.sublabel }}</text>
    </g>

    <g v-for="panel in PANELS" :key="panel.task" :transform="`translate(${panel.x} 0)`">
      <text class="strong" x="0" :y="TOP - 46">{{ panel.task }}</text>
      <text class="small muted" x="0" :y="TOP - 29">{{ panel.dataset }}</text>
      <g v-for="tick in TICKS" :key="tick">
        <line :x1="widthOf(tick)" :x2="widthOf(tick)" :y1="TOP" :y2="BOTTOM" stroke="var(--google-border)" />
        <text class="small muted middle" :x="widthOf(tick)" :y="BOTTOM + 16">{{ tick }}</text>
      </g>
      <g v-for="(value, i) in panel.values" :key="i" :transform="`translate(0 ${TOP + (i + 0.5) * ROW})`">
        <rect y="-14" :width="widthOf(value)" height="28" :fill="PRIOR_GROUPS[i].color" />
        <text class="strong value end" :x="widthOf(value) - 8" y="4.5">{{ value.toFixed(1) }}</text>
      </g>
      <line class="baseline" :x1="widthOf(panel.baseline)" :x2="widthOf(panel.baseline)" :y1="TOP - 8" :y2="BOTTOM" />
      <text class="small middle" :x="widthOf(panel.baseline)" :y="TOP - 10">{{ panel.baseline.toFixed(1) }}</text>
    </g>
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
