<script setup lang="ts">
import { LANGUAGES } from '../../../data/languages'
import { PRIOR_WORK_RESULTS } from '../../../data/priorWork'

/** Scores from the paper: trained in English, then tested in each language. The line marks a BERT trained on all of them */
const PANEL = { x: 424, gap: 257 }
const BAR = { width: 35, step: 41, perPoint: 2.5 }
const BASE_Y = 430
/** The line reaches a little past its bar on both sides */
const OVERHANG = 3
</script>

<template>
  <g>
    <g v-for="(result, i) in PRIOR_WORK_RESULTS" :key="result.task" :transform="`translate(${PANEL.x + i * PANEL.gap} ${BASE_Y})`">
      <text y="-296">
        <tspan class="t-heading">{{ result.task }}</tspan>
        <tspan class="t-label muted" dx="10">{{ result.metric }}</tspan>
      </text>
      <g v-for="([language, score, joint], column) in result.scores" :key="language" :transform="`translate(${column * BAR.step} 0)`">
        <rect :y="-score * BAR.perPoint" :width="BAR.width" :height="score * BAR.perPoint" rx="3" :style="{ fill: LANGUAGES[language].color }" />
        <text class="t-label middle" :class="{ 'on-color': language !== 'es' }" :x="BAR.width / 2" y="-12">{{ score.toFixed(1) }}</text>
        <text class="t-label middle" :x="BAR.width / 2" y="24">{{ LANGUAGES[language].short }}</text>
        <g :transform="`translate(0 ${-joint * BAR.perPoint})`">
          <line :x1="-OVERHANG" :x2="BAR.width + OVERHANG" stroke="white" stroke-width="7" />
          <line :x1="-OVERHANG" :x2="BAR.width + OVERHANG" stroke="var(--google-gray)" stroke-width="3" />
          <text v-if="language === 'zh'" class="t-label muted" :x="BAR.width + OVERHANG + 4" dominant-baseline="central">{{ joint.toFixed(1) }}</text>
        </g>
      </g>
      <line :x2="BAR.step * 4 + BAR.width" stroke="var(--google-gray)" stroke-width="1.5" />
    </g>
    <g :transform="`translate(${PANEL.x} ${BASE_Y + 56})`">
      <line x2="28" stroke="var(--google-gray)" stroke-width="3" />
      <text class="t-label muted" x="38" dominant-baseline="central">所有語言一起訓練的 BERT</text>
    </g>
  </g>
</template>
