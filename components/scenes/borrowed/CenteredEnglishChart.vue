<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { english } from '../../../data/geometry'
import ChartUnit from '../../charts/ChartUnit.vue'
import { BPB_UNIT, formatScore, TASK } from '../../charts/layout'
import { MARGIN } from '../../stage/layout'

/**
 * English scores of the own model before and after centering. Two columns on
 * one vertical scale, because the text compares the upper and the lower number
 * of each column. Lower is better, so better is further down.
 */
export type CenteredPoint = 'before-unrelated' | 'before-correct' | 'after-unrelated' | 'after-correct'

const props = defineProps<{
  /** Points already revealed */
  points: CenteredPoint[]
  /** Name the distance between the two numbers of each column */
  showGaps?: boolean
}>()

const PLOT = { left: 330, right: 890, top: 172, bottom: 378 }
const DOMAIN = { min: 0.8, max: 1.2 }
const TICKS = [0.8, 0.9, 1.0, 1.1, 1.2]
const HEADER_Y = 110
const NAME_Y = 150

const columns = [
  { id: 'before', name: '置中前', x: 470, scores: english.frozen },
  { id: 'after', name: '按詞頻置中後', x: 730, scores: english.frozenCentered },
] as const
const conditions = ['unrelated', 'correct'] as const

const yOf = (value: number) =>
  PLOT.bottom - (value - DOMAIN.min) / (DOMAIN.max - DOMAIN.min) * (PLOT.bottom - PLOT.top)
const has = (id: string) => props.points.includes(id as CenteredPoint)

/** A hidden point waits on the same condition of the first column */
const targets = computed(() => Object.fromEntries(columns.flatMap(column => conditions.flatMap((condition) => {
  const id = `${column.id}-${condition}`
  const at = has(id) ? column : columns[0]
  return [[`${id}.x`, at.x], [`${id}.y`, yOf(at.scores[condition].value)]]
}))))
const positions = useTween(() => targets.value, { duration: DURATION.move })

const marks = computed(() => columns.flatMap(column => conditions.map((condition) => {
  const id = `${column.id}-${condition}`
  return {
    id,
    x: positions.value[`${id}.x`],
    y: positions.value[`${id}.y`],
    hollow: condition === 'unrelated',
    text: formatScore(column.scores[condition]),
    show: has(id),
  }
})))

const pairs = computed(() => columns.map(column => ({
  ...column,
  top: yOf(column.scores.unrelated.value),
  bottom: yOf(column.scores.correct.value),
  difference: (column.scores.unrelated.value - column.scores.correct.value).toFixed(3),
  complete: has(`${column.id}-unrelated`) && has(`${column.id}-correct`),
})))

const legend = [
  { text: '無關中文', hollow: true, x: 730 },
  { text: '正確原文', hollow: false, x: 832 },
]
const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity var(--motion-fade) ease' })
</script>

<template>
  <g>
    <text :x="MARGIN" :y="HEADER_Y">
      <tspan class="t-heading">{{ TASK.english }}</tspan>
      <ChartUnit :show="points.length > 0" dx="14">{{ BPB_UNIT }}</ChartUnit>
    </text>
    <g v-for="item in legend" :key="item.text" :transform="`translate(${item.x} ${HEADER_Y - 6})`">
      <circle cx="-14" r="6.5" :fill="item.hollow ? 'white' : 'var(--lang-en)'" stroke="var(--lang-en)" stroke-width="2.5" />
      <text class="t-label" dominant-baseline="central">{{ item.text }}</text>
    </g>

    <g v-for="tick in TICKS" :key="tick">
      <line :x1="PLOT.left" :x2="PLOT.right" :y1="yOf(tick)" :y2="yOf(tick)" stroke="var(--stage-faint)" stroke-width="1.5" />
      <text class="t-note muted end" :x="PLOT.left - 14" :y="yOf(tick)" dominant-baseline="central">{{ tick.toFixed(1) }}</text>
    </g>

    <g v-for="pair in pairs" :key="pair.id">
      <text class="t-label middle" :x="pair.x" :y="NAME_Y">{{ pair.name }}</text>
      <line
        :x1="pair.x"
        :x2="pair.x"
        :y1="pair.top"
        :y2="pair.bottom"
        stroke="var(--lang-en)"
        stroke-width="4"
        :style="{ opacity: pair.complete ? 0.4 : 0, transition: 'opacity var(--motion-fade) ease' }"
      />
      <g :style="fade(pair.complete && !!showGaps)">
        <path :d="`M${pair.x - 26} ${pair.top}h8m-8 0V${pair.bottom}h8`" fill="none" stroke="var(--google-ink)" stroke-width="2" />
        <text class="t-label end" :x="pair.x - 38" :y="(pair.top + pair.bottom) / 2" dominant-baseline="central">{{ pair.difference }}</text>
      </g>
    </g>

    <g v-for="mark in marks" :key="mark.id" :style="fade(mark.show)">
      <circle :cx="mark.x" :cy="mark.y" r="9" :fill="mark.hollow ? 'white' : 'var(--lang-en)'" stroke="var(--lang-en)" stroke-width="3.5" />
      <text class="t-value" :x="mark.x + 22" :y="mark.y" dominant-baseline="central">{{ mark.text }}</text>
    </g>
  </g>
</template>
