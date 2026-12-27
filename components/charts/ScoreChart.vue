<script setup lang="ts">
import type { Score } from '../../data/geometry'
import { computed } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'
import ChartUnit from './ChartUnit.vue'
import { BPB_UNIT, CHART, formatScore, GRID, HEADER_GAP } from './layout'

/**
 * Scores as points on one shared horizontal scale, one row per model or
 * condition. A point can start from another point (`from`), so a second
 * condition visibly moves away from the first. Everything is addressed by id:
 * giving a point a new row or value moves it there.
 */
export interface ChartRow {
  id: string
  label?: string
  /** Smaller second line */
  note?: string
  /** Distance from the first row in units of `rowGap`; defaults to the list position */
  slot?: number
  show?: boolean
  dim?: boolean
}

export interface ChartPoint {
  id: string
  row: string
  score: Score
  /** Hollow = first condition, solid = second condition */
  hollow?: boolean
  show?: boolean
  dim?: boolean
  /** Point it emerges from */
  from?: string
  /** Place it here instead of on the scale, e.g. while values are read as a table */
  at?: { x: number, y: number }
  /** Position of the number; defaults to above for hollow, below for solid points */
  label?: 'above' | 'below' | 'right' | 'none'
  color?: string
}

export interface ChartLink { from: string, to: string, show?: boolean, dim?: boolean }

/** Names the distance between two points of one row, written next to the pair */
export interface ChartGap {
  from: string
  to: string
  text: string
  show?: boolean
  side?: 'left' | 'right'
}

interface LegendItem {
  text: string
  hollow?: boolean
  color?: string
  /** Square mark: explains only the colour, whether points are hollow or solid */
  swatch?: boolean
  show?: boolean
}

const props = withDefaults(defineProps<{
  x?: number
  y?: number
  width?: number
  rowGap?: number
  labelWidth?: number
  domain: [number, number]
  /** Distance between tick marks */
  tickStep?: number
  /** What is being predicted */
  task?: string
  rows: ChartRow[]
  points: ChartPoint[]
  links?: ChartLink[]
  gaps?: ChartGap[]
  legend?: LegendItem[]
  color?: string
  showAxis?: boolean
  showHeader?: boolean
  /** Rows the axis has to clear; defaults to all shown rows */
  axisSlots?: number
}>(), {
  x: CHART.x,
  y: CHART.y,
  width: CHART.width,
  rowGap: CHART.rowGap,
  labelWidth: CHART.labelWidth,
  tickStep: 0.5,
  links: () => [],
  gaps: () => [],
  legend: () => [],
  color: 'var(--lang-zh)',
  showAxis: true,
  showHeader: true,
})

const MOVE = { duration: DURATION.move }
const RADIUS = 9
const domain = useTween(() => [...props.domain], MOVE)
const scale = (value: number) =>
  props.x + (value - domain.value[0]) / (domain.value[1] - domain.value[0]) * props.width

const rowSlots = useTween(() => Object.fromEntries(
  props.rows.map((row, i) => [row.id, row.slot ?? i]),
), MOVE)
const rowY = (id: string) => props.y + (rowSlots.value[id] ?? 0) * props.rowGap

const byId = computed(() => new Map(props.points.map(p => [p.id, p])))

/** Hidden points wait on the point they emerge from */
const values = useTween(() => Object.fromEntries(props.points.flatMap((point) => {
  const origin = point.show === false && point.from ? byId.value.get(point.from)! : point
  const { value, slot } = origin.at ? offScale(origin.at) : onScale(origin)
  return [[`${point.id}.value`, value], [`${point.id}.slot`, slot]]
})), MOVE)

function onScale(point: ChartPoint) {
  const index = props.rows.findIndex(r => r.id === point.row)
  return { value: point.score.value, slot: props.rows[index]?.slot ?? index }
}
/** The value and row that would put a point at these coordinates */
function offScale({ x, y }: { x: number, y: number }) {
  const [min, max] = props.domain
  return { value: min + (x - props.x) / props.width * (max - min), slot: (y - props.y) / props.rowGap }
}

const position = (id: string) => ({
  x: scale(values.value[`${id}.value`]),
  y: props.y + values.value[`${id}.slot`] * props.rowGap,
})

const labelSide = (point: ChartPoint) => point.label ?? (point.hollow ? 'above' : 'below')

/** The unit waits for the first number */
const hasNumbers = computed(() => props.points.some(p => p.show !== false && labelSide(p) !== 'none'))

/** Centre and baseline of the number relative to its point */
const LABEL_OFFSET = { above: [0, -20], below: [0, 33], right: [58, 7], none: [0, 0] }
const labelOffsets = useTween(() => Object.fromEntries(props.points.flatMap((point) => {
  const [x, y] = LABEL_OFFSET[labelSide(point)]
  return [[`${point.id}.x`, x], [`${point.id}.y`, y]]
})), MOVE)

const ticks = computed(() => {
  const [min, max] = props.domain
  const count = Math.floor((max - min) / props.tickStep + 1e-6)
  return Array.from({ length: count + 1 }, (_, i) => +(min + i * props.tickStep).toFixed(3))
})
const axisSlots = useTween(() => props.axisSlots
  ?? Math.max(...props.rows.filter(r => r.show !== false).map(r => (r.slot ?? props.rows.indexOf(r)) + 1), 1))
const axisY = computed(() => props.y + (axisSlots.value - GRID.below) * props.rowGap)
const top = computed(() => props.y - props.rowGap * GRID.above)

/** Flat bracket along the row, open towards the two points */
function gapShape(gap: ChartGap) {
  const xs = [position(gap.from).x, position(gap.to).x].sort((a, b) => a - b)
  const y = position(gap.from).y
  const inner = RADIUS + 5
  return {
    bracket: xs[1] - xs[0] > inner * 2 + 8
      ? `M${xs[0] + inner} ${y - 6}v12m0 -6H${xs[1] - inner}m0 -6v12`
      : '',
    textX: gap.side === 'left' ? xs[0] - 24 : xs[1] + 24,
  }
}

const opacity = (item: { show?: boolean, dim?: boolean }) => item.show === false ? 0 : item.dim ? 0.18 : 1
const fade = (item: { show?: boolean, dim?: boolean }) => ({
  opacity: opacity(item),
  transition: 'opacity var(--motion-fade) ease',
})

/** Legend entries laid out right-aligned on the header line */
const legendItems = computed(() => {
  let x = props.x + props.width
  return [...props.legend].reverse().map((item) => {
    x -= textWidth(item.text)
    const textX = x
    x -= 40
    return { ...item, textX, markX: textX - 14 }
  })
})
const textWidth = (text: string) =>
  [...text].reduce((sum, c) => sum + (c.charCodeAt(0) > 0x2E80 ? 16 : 8.8), 0)
</script>

<template>
  <g>
    <g :style="fade({ show: showHeader })">
      <text :x="x - labelWidth" :y="top - HEADER_GAP">
        <tspan class="t-heading">{{ task }}</tspan>
        <ChartUnit :show="hasNumbers" dx="14">{{ BPB_UNIT }}</ChartUnit>
      </text>
      <g v-for="item in legendItems" :key="item.text" :style="fade(item)">
        <rect
          v-if="item.swatch"
          :x="item.markX - 6.5"
          :y="top - 26.5"
          width="13"
          height="13"
          :fill="item.color ?? color"
        />
        <circle
          v-else
          :cx="item.markX"
          :cy="top - 20"
          r="6.5"
          :fill="item.hollow ? 'white' : item.color ?? color"
          :stroke="item.color ?? color"
          stroke-width="2.5"
        />
        <text class="t-label" :x="item.textX" :y="top - 20" dominant-baseline="central">{{ item.text }}</text>
      </g>
    </g>

    <g :style="fade({ show: showAxis })">
      <g v-for="tick in ticks" :key="tick">
        <line :x1="scale(tick)" :x2="scale(tick)" :y1="top" :y2="axisY" stroke="var(--stage-faint)" stroke-width="1.5" />
        <text class="t-note muted middle" :x="scale(tick)" :y="axisY + 20">{{ tick.toFixed(1) }}</text>
      </g>
      <line :x1="x" :x2="x + width" :y1="axisY" :y2="axisY" stroke="var(--stage-line)" stroke-width="1.5" />
    </g>

    <g
      v-for="row in rows"
      :key="row.id"
      :transform="`translate(${x - labelWidth} ${rowY(row.id)})`"
      :style="fade(row)"
    >
      <!-- Origin: left edge of the label column, centre line of the row -->
      <slot name="row" :row="row">
        <text class="t-label" y="0" :dominant-baseline="row.note ? 'auto' : 'central'">{{ row.label }}</text>
        <text v-if="row.note" class="t-note muted" y="20">{{ row.note }}</text>
      </slot>
    </g>

    <line
      v-for="link in links"
      :key="`${link.from}-${link.to}`"
      :x1="position(link.from).x"
      :y1="position(link.from).y"
      :x2="position(link.to).x"
      :y2="position(link.to).y"
      :stroke="byId.get(link.to)?.color ?? color"
      stroke-width="4"
      stroke-linecap="round"
      :style="{ opacity: opacity(link) * 0.4, transition: 'opacity var(--motion-fade) ease' }"
    />

    <g v-for="point in points" :key="point.id" :style="fade(point)">
      <circle
        :cx="position(point.id).x"
        :cy="position(point.id).y"
        :r="RADIUS"
        :style="{ fill: point.hollow ? 'white' : point.color ?? color, stroke: point.color ?? color, transition: 'fill var(--motion-fade) ease' }"
        stroke-width="3.5"
      />
      <text
        v-if="labelSide(point) !== 'none'"
        class="middle"
        :x="position(point.id).x + labelOffsets[`${point.id}.x`]"
        :y="position(point.id).y + labelOffsets[`${point.id}.y`]"
      >
        <tspan v-if="point.score.approx" class="t-note muted">約 </tspan>
        <tspan class="t-value">{{ formatScore(point.score) }}</tspan>
      </text>
    </g>

    <g v-for="gap in gaps" :key="`${gap.from}-${gap.to}`" :style="fade({ show: gap.show })">
      <path :d="gapShape(gap).bracket" fill="none" stroke="var(--google-ink)" stroke-width="2" />
      <text
        class="t-label"
        :class="{ end: gap.side === 'left' }"
        :x="gapShape(gap).textX"
        :y="position(gap.from).y"
        dominant-baseline="central"
      >{{ gap.text }}</text>
    </g>
  </g>
</template>
