<script setup lang="ts">
import type { LabStoryData, StoryScore } from '../../../data/labs'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import Fade from '../../stage/Fade.vue'
import { MARGIN, STAGE } from '../../stage/layout'
import { HEADER_Y } from './octoberLayout'

/** The scores of one lab from day to day; every moment adds its own */
const props = withDefaults(defineProps<{
  story: LabStoryData
  /** Number of moments told, 1 = the opening */
  told: number
  /** Number of moments whose scores are shown; all told ones by default */
  scored?: number
  /** The original model's score, as a dashed line across the days */
  showReference?: boolean
}>(), { showReference: true })

const RIGHT = STAGE.width - MARGIN
const MOMENT_Y = 134
const PLOT = { top: 190, bottom: 446 }
const TICK_Y = PLOT.bottom + 26
const FOOT_Y = STAGE.height - 28

const xOf = (at: number) => {
  const [from, to] = props.story.days
  return MARGIN + (at - from) / (to - from) * (RIGHT - MARGIN)
}
const yOf = (value: string) => {
  const [low, high] = props.story.scale
  return PLOT.bottom - (Number(value) - low) / (high - low) * (PLOT.bottom - PLOT.top)
}

const scores = computed(() => props.story.moments.flatMap(({ scores }, moment) =>
  scores.map((score, i) => ({ ...score, x: xOf(score.at), y: yOf(score.value), shown: moment < (props.scored ?? props.told), delay: 300 + i * 600 }))))
const ours = computed(() => scores.value.filter(score => !score.by))

/** Our line grows to the last score reached */
const reached = useTween(() => Math.max(ours.value.filter(score => score.shown).length - 1, 0), { delay: 200 })
const line = computed(() => {
  const points = ours.value
  const whole = Math.floor(reached.value)
  const drawn = points.slice(0, whole + 1).map(({ x, y }) => ({ x, y }))
  const next = points[whole + 1]
  if (next) {
    const t = reached.value - whole
    const { x, y } = points[whole]
    drawn.push({ x: x + (next.x - x) * t, y: y + (next.y - y) * t })
  }
  return drawn.map(({ x, y }) => `${x},${y}`).join(' ')
})

const labelX = (score: StoryScore & { x: number }) => score.x + (score.side === 'left' ? -12 : 12)
const referenceY = computed(() => yOf(props.story.reference.value))
/** Drawn from left to right */
const referenceEnd = useTween(() => props.showReference ? RIGHT : MARGIN, { duration: DURATION.move })
</script>

<template>
  <g>
    <text class="t-title" :x="MARGIN" :y="HEADER_Y">{{ story.model }}</text>
    <text class="t-body end" :x="RIGHT" :y="HEADER_Y">{{ story.limit }}</text>
    <Fade v-for="(moment, i) in story.moments" :key="moment.date" :show="i === told - 1" :duration="300" :delay="200">
      <text class="t-heading" :x="MARGIN" :y="MOMENT_Y">{{ moment.date }}<tspan class="moment" dx="14">{{ moment.text }}</tspan></text>
    </Fade>

    <line :x1="MARGIN" :x2="RIGHT" :y1="PLOT.bottom" :y2="PLOT.bottom" stroke="var(--google-gray)" stroke-width="2" />
    <g v-for="tick in story.ticks" :key="tick.label">
      <line :x1="xOf(tick.at)" :x2="xOf(tick.at)" :y1="PLOT.bottom" :y2="PLOT.bottom + 6" stroke="var(--google-gray)" stroke-width="2" />
      <text class="t-note muted" :x="xOf(tick.at)" :y="TICK_Y">{{ tick.label }}</text>
    </g>

    <line v-if="referenceEnd > MARGIN" :x1="MARGIN" :x2="referenceEnd" :y1="referenceY" :y2="referenceY" stroke="var(--google-gray)" stroke-width="2" stroke-dasharray="7 6" />
    <Fade :show="showReference" :delay="300">
      <text class="t-label muted" :x="MARGIN" :y="referenceY - 10">{{ story.reference.name }}　{{ story.reference.value }}</text>
    </Fade>

    <polyline :points="line" fill="none" stroke="var(--google-blue)" stroke-width="3" stroke-linejoin="round" />
    <Fade v-for="score in scores" :key="score.value" :show="score.shown" :delay="score.delay">
      <circle :cx="score.x" :cy="score.y" r="6" :fill="score.by ? 'var(--google-gray)' : 'var(--google-blue)'" />
      <text
        class="t-value"
        :class="[score.by ? 'muted' : 'ours', { end: score.side === 'left' }]"
        :x="labelX(score)"
        :y="score.y + (score.side === 'left' ? 22 : -6)"
      ><tspan v-if="score.by" class="who">{{ score.by }}&nbsp;</tspan>{{ score.value }}</text>
    </Fade>

    <text class="t-note muted" :x="MARGIN" :y="FOOT_Y">Perplexity（PPL，越低越好）</text>
  </g>
</template>

<style scoped>
.moment {
  font-weight: 400;
}

.who {
  font-size: 14px;
  font-weight: 400;
}

.stage-root svg .ours {
  fill: var(--google-blue-dark);
}
</style>
