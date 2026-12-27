<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'

/** The two parts of the overall difference on one scale, finally joined head to tail */
const props = defineProps<{
  /** What is subtracted from what */
  title: string
  difference: { language: number, withinLanguage: number, total: number }
  /** Colour of the two parts */
  color: string
  show?: boolean
  showLanguage?: boolean
  showWithinLanguage?: boolean
  /** The second part starts where the first one ends */
  joined?: boolean
}>()

const { language, withinLanguage, total } = props.difference

const HEADER_Y = 262
const AXIS = { zeroX: 530, top: 310, bottom: 500, perBpb: 380 }
const ROW_Y = { language: 340, withinLanguage: 398, total: 456 }
const TICKS = [-0.5, 0, 0.5]
const BAR = 22

const xOf = (difference: number) => AXIS.zeroX + difference * AXIS.perBpb
const signed = (value: number) => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(3)}`

/** Lengths grow from their start; the second bar moves as a whole */
const languageLength = useTween(() => props.showLanguage ? language : 0, { duration: DURATION.move })
const withinLength = useTween(() => props.showWithinLanguage ? withinLanguage : 0, { duration: DURATION.move })
const withinStart = useTween(() => props.joined ? language : 0, { duration: DURATION.slow })

const bars = computed(() => [
  { id: 'language', name: '語言選擇', y: ROW_Y.language, from: 0, to: languageLength.value, value: language, show: props.showLanguage },
  { id: 'within', name: '語言內排序', y: ROW_Y.withinLanguage, from: withinStart.value, to: withinStart.value + withinLength.value, value: withinLanguage, show: props.showWithinLanguage },
])
</script>

<template>
  <Fade :show="show">
    <text :x="MARGIN" :y="HEADER_Y">
      <tspan class="t-heading">{{ title }}</tspan>
      <tspan class="t-label muted" dx="14">預測誤差變化（BPB，越低越好）</tspan>
    </text>
    <g v-for="tick in TICKS" :key="tick">
      <line :x1="xOf(tick)" :x2="xOf(tick)" :y1="AXIS.top" :y2="AXIS.bottom" :stroke="tick ? 'var(--stage-faint)' : 'var(--google-gray)'" stroke-width="1.5" />
      <text class="t-note muted middle" :x="xOf(tick)" :y="AXIS.bottom + 20">{{ tick ? signed(tick).slice(0, 4) : 0 }}</text>
    </g>
    <text class="t-label muted end" :x="AXIS.zeroX - 14" :y="AXIS.top - 8">← 改善</text>
    <text class="t-label muted" :x="AXIS.zeroX + 14" :y="AXIS.top - 8">退步 →</text>

    <!-- Where the first part ends, the second one starts -->
    <Fade :show="joined" :delay="900">
      <path
        :d="`M${xOf(language)} ${ROW_Y.language}V${ROW_Y.withinLanguage}M${xOf(total)} ${ROW_Y.withinLanguage}V${ROW_Y.total}`"
        stroke="var(--google-ink)"
        stroke-width="1.5"
        stroke-dasharray="4 4"
      />
    </Fade>

    <Fade v-for="bar in bars" :key="bar.id" :show="bar.show">
      <text class="t-label" :x="MARGIN" :y="bar.y" dominant-baseline="central">{{ bar.name }}</text>
      <rect
        :x="xOf(Math.min(bar.from, bar.to))"
        :y="bar.y - BAR / 2"
        :width="Math.abs(bar.to - bar.from) * AXIS.perBpb"
        :height="BAR"
        rx="4"
        :fill="color"
      />
      <text
        class="t-value"
        :class="{ end: bar.value < 0 }"
        :x="xOf(bar.to) + (bar.value < 0 ? -12 : 12)"
        :y="bar.y"
        dominant-baseline="central"
      >{{ signed(bar.value) }}</text>
    </Fade>

    <Fade :show="joined" :delay="1100">
      <text class="t-label" :x="MARGIN" :y="ROW_Y.total" dominant-baseline="central">整體</text>
      <rect :x="xOf(Math.min(total, 0))" :y="ROW_Y.total - BAR / 2" :width="Math.abs(total) * AXIS.perBpb" :height="BAR" rx="4" fill="var(--google-ink)" />
      <text class="t-value" :class="{ end: total < 0 }" :x="xOf(total) + (total < 0 ? -12 : 12)" :y="ROW_Y.total" dominant-baseline="central">{{ signed(total) }}</text>
    </Fade>
  </Fade>
</template>
