<script setup lang="ts">
import { LANGUAGES } from '../../../data/languages'
import { PRIOR_WORK_RESULTS } from '../../../data/priorWork'

/** Scores from the paper: trained in English, then tested in each language */
const PANEL = { x: 424, gap: 262 }
const BAR = { width: 38, step: 47, perPoint: 2.5 }
const BASE_Y = 430
</script>

<template>
  <g>
    <g v-for="(result, i) in PRIOR_WORK_RESULTS" :key="result.task" :transform="`translate(${PANEL.x + i * PANEL.gap} ${BASE_Y})`">
      <text y="-296">
        <tspan class="t-heading">{{ result.task }}</tspan>
        <tspan class="t-label muted" dx="10">{{ result.metric }}</tspan>
      </text>
      <g v-for="([language, score], column) in result.scores" :key="language" :transform="`translate(${column * BAR.step} 0)`">
        <rect :y="-score * BAR.perPoint" :width="BAR.width" :height="score * BAR.perPoint" rx="3" :style="{ fill: LANGUAGES[language].color }" />
        <text class="t-label middle" :x="BAR.width / 2" :y="-score * BAR.perPoint - 9">{{ score.toFixed(1) }}</text>
        <text class="t-label middle" :x="BAR.width / 2" y="24">{{ LANGUAGES[language].short }}</text>
      </g>
      <line :x2="BAR.step * 4 + BAR.width" stroke="var(--google-gray)" stroke-width="1.5" />
    </g>
  </g>
</template>
