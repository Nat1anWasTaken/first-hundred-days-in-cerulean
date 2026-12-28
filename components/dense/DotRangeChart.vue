<script setup lang="ts">
import { computed } from 'vue'
import { arrowPath } from './arrow'

/**
 * Scores as points on one horizontal scale, one row per model or condition.
 * Numbers look for a free place around their point, so they never cover each
 * other; `labelPos` is the place tried first.
 */
type Shape = 'circle' | 'diamond'
type Side = 'top' | 'bottom' | 'left' | 'right'

export interface DotPoint {
  value: number
  /** Shown with 「約」 */
  approx?: boolean
  /** Replaces the number */
  label?: string
  color?: string
  hollow?: boolean
  shape?: Shape
  labelPos?: Side
}

export interface DotConnector {
  /** Positions in the `points` of the row; the arrow points at `to` */
  from: number
  to: number
  color?: string
  delta?: string
  deltaColor?: string
}

export interface DotRow {
  label: string
  sublabel?: string
  highlight?: boolean
  points: DotPoint[]
  connectors?: DotConnector[]
}

export interface DotLegendItem {
  label: string
  color: string
  hollow?: boolean
  shape?: Shape
}

const props = withDefaults(defineProps<{
  title?: string
  unit?: string
  domain: [number, number]
  ticks: number[]
  rows: DotRow[]
  legend?: DotLegendItem[]
  width?: number
  rowHeight?: number
  labelWidth?: number
}>(), {
  unit: 'BPB，越低越好',
  width: 500,
  rowHeight: 48,
  labelWidth: 155,
})

const DEFAULT_COLOR = 'var(--lang-zh)'
const RADIUS = 5.5
const FONT_SIZE = 12
const LINE_HEIGHT = 20
/** Room for half a number at both ends of the scale */
const SCALE_PADDING = 28
const SIDES: Side[] = ['top', 'bottom', 'right', 'left']

const MARKS: Record<Shape, string> = {
  circle: 'M-5.5 0a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z',
  diamond: 'M0 -7L7 0L0 7L-7 0Z',
}

/** Centre and size */
interface Box { x: number, y: number, width: number, height: number }

const textWidth = (text: string, size = FONT_SIZE) =>
  [...text].reduce((sum, c) => sum + (c.charCodeAt(0) > 0x2E80 ? 1 : 0.6) * size, 0)

const overlaps = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) * 2 < a.width + b.width && Math.abs(a.y - b.y) * 2 < a.height + b.height

const scale = (value: number) => {
  const [min, max] = props.domain
  const left = props.labelWidth + SCALE_PADDING
  return left + (value - min) / (max - min) * (props.width - SCALE_PADDING - left)
}

/** Legend entries from left to right, in as many lines as they need */
const legendItems = computed(() => {
  let x = 0
  let line = 0
  return (props.legend ?? []).map((item) => {
    const width = 18 + textWidth(item.label) + 16
    if (x > 0 && x + width > props.width) {
      x = 0
      line++
    }
    const placed = { ...item, x, line }
    x += width
    return placed
  })
})

const titleHeight = computed(() => props.title || props.unit ? LINE_HEIGHT + 4 : 0)
const top = computed(() => {
  const lines = legendItems.value.length ? legendItems.value[legendItems.value.length - 1].line + 1 : 0
  return titleHeight.value + lines * LINE_HEIGHT + 2
})
const axisY = computed(() => top.value + props.rows.length * props.rowHeight)
const height = computed(() => axisY.value + 20)

const tickDigits = computed(() => Math.max(0, ...props.ticks.map(t => (String(t).split('.')[1] ?? '').length)))

/** A text of this width beside a point, relative to the centre line of the row */
function beside(x: number, width: number, side: Side): Box {
  const across = RADIUS + 6 + width / 2
  const dx = { top: 0, bottom: 0, left: -across, right: across }[side]
  const dy = { top: -15, bottom: 15, left: 0, right: 0 }[side]
  return { x: x + dx, y: dy, width, height: 13 }
}

/** Takes the first free place; if there is none, the outer end of the row */
function place(places: Box[], taken: Box[]) {
  const { width } = places[0]
  const outer = [
    Math.max(...taken.map(b => b.x + b.width / 2)) + 6 + width / 2,
    Math.min(...taken.map(b => b.x - b.width / 2)) - 6 - width / 2,
  ].map(x => ({ x, y: 0, width, height: 13 }))
  const box = [...places, ...outer].find(b =>
    b.x - b.width / 2 >= props.labelWidth
    && b.x + b.width / 2 <= props.width
    && !taken.some(other => overlaps(b, other)),
  ) ?? places[0]
  taken.push(box)
  return box
}

const layout = computed(() => props.rows.map((row, i) => {
  const points = row.points.map(point => ({
    ...point,
    x: scale(point.value),
    color: point.color ?? DEFAULT_COLOR,
    text: point.label ?? `${point.approx ? '約 ' : ''}${point.value.toFixed(3)}`,
  }))
  const connectors = (row.connectors ?? []).map((connector) => {
    const from = points[connector.from]
    const to = points[connector.to]
    const direction = Math.sign(to.x - from.x)
    const edge = (RADIUS + 2) * direction
    return {
      ...connector,
      color: connector.color ?? to.color,
      middle: (from.x + to.x) / 2,
      length: Math.abs(to.x - from.x),
      // Points that touch leave no room for an arrow
      path: Math.abs(to.x - from.x) > RADIUS * 2 + 12 ? arrowPath(from.x + edge, 0, to.x - edge, 0, 5) : '',
    }
  })

  const taken: Box[] = [
    ...points.map(p => ({ x: p.x, y: 0, width: RADIUS * 2 + 2, height: RADIUS * 2 + 2 })),
    ...connectors.map(c => ({ x: c.middle, y: 0, width: c.length, height: 6 })),
  ]
  // Numbers with a wish choose first
  const order = [...points].sort((a, b) => Number(!!b.labelPos) - Number(!!a.labelPos))
  const labels = order.map((point) => {
    const sides = point.labelPos ? [point.labelPos, ...SIDES.filter(s => s !== point.labelPos)] : SIDES
    const width = textWidth(point.text)
    return { text: point.text, ...place(sides.map(side => beside(point.x, width, side)), taken) }
  })
  const deltas = connectors.flatMap(({ delta, deltaColor, middle }) => {
    if (!delta)
      return []
    const width = textWidth(delta)
    const places = (['bottom', 'top'] as const).map(side => beside(middle, width, side))
    return [{ text: delta, color: deltaColor ?? 'var(--google-muted)', ...place(places, taken) }]
  })
  return { ...row, y: top.value + (i + 0.5) * props.rowHeight, points, connectors, labels, deltas }
}))
</script>

<template>
  <svg class="dense-svg" :viewBox="`0 0 ${width} ${height}`" role="img" :aria-label="title ?? unit">
    <text v-if="title" class="strong" x="0" y="14">{{ title }}</text>
    <text v-if="unit" class="small muted end" :x="width" y="14">{{ unit }}</text>

    <g v-for="item in legendItems" :key="item.label" :transform="`translate(${item.x} ${titleHeight + item.line * LINE_HEIGHT + 8})`">
      <path :d="MARKS[item.shape ?? 'circle']" transform="translate(7 0)" :fill="item.hollow ? 'white' : item.color" :stroke="item.color" stroke-width="2" />
      <text class="value" x="18" y="4.2">{{ item.label }}</text>
    </g>

    <template v-for="(row, i) in layout" :key="i">
      <rect v-if="row.highlight" x="0" :y="row.y - rowHeight / 2" :width="width" :height="rowHeight" fill="var(--google-blue-soft)" opacity="0.6" />
      <line v-if="i > 0" x1="0" :x2="width" :y1="row.y - rowHeight / 2" :y2="row.y - rowHeight / 2" stroke="var(--stage-faint)" />
    </template>

    <g v-for="tick in ticks" :key="tick">
      <line :x1="scale(tick)" :x2="scale(tick)" :y1="top" :y2="axisY" stroke="var(--stage-faint)" />
      <text class="small muted middle" :x="scale(tick)" :y="axisY + 15">{{ tick.toFixed(tickDigits) }}</text>
    </g>
    <line :x1="labelWidth" :x2="width" :y1="axisY" :y2="axisY" stroke="var(--google-border)" />

    <g v-for="(row, i) in layout" :key="i" :transform="`translate(0 ${row.y})`">
      <text :class="{ strong: row.highlight }" x="6" :y="row.sublabel ? -3 : 4.5">{{ row.label }}</text>
      <text v-if="row.sublabel" class="small muted" x="6" y="13">{{ row.sublabel }}</text>

      <path v-for="(connector, c) in row.connectors" :key="c" :d="connector.path" fill="none" :stroke="connector.color" stroke-width="1.8" opacity="0.65" />
      <path
        v-for="(point, p) in row.points"
        :key="p"
        :d="MARKS[point.shape ?? 'circle']"
        :transform="`translate(${point.x} 0)`"
        :fill="point.hollow ? 'white' : point.color"
        :stroke="point.color"
        stroke-width="2"
      />
      <text v-for="(label, l) in row.labels" :key="l" class="value middle" :x="label.x" :y="label.y + 4.2">{{ label.text }}</text>
      <text v-for="(delta, d) in row.deltas" :key="d" class="value strong middle" :x="delta.x" :y="delta.y + 4.2" :style="{ fill: delta.color }">{{ delta.text }}</text>
    </g>
  </svg>
</template>

<style scoped>
.dense-svg .value {
  font-size: 12px;
}
</style>
