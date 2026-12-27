<script setup lang="ts">
import { computed } from 'vue'
import { useTween } from '../../composables/useTween'
import { createRandom } from './random'

/**
 * The embedding as a grid: one row per token, cell shade = vector component.
 * Rows listed in `highlights` get their language colour and a label.
 */
interface RowHighlight {
  row: number
  color: string
  show?: boolean
}

const props = withDefaults(defineProps<{
  x?: number
  y?: number
  width?: number
  height?: number
  rows?: number
  columns?: number
  color?: string
  highlights?: RowHighlight[]
  /** Changes the pattern: a different seed is a different table */
  seed?: number
  /** 0–1, how far training has moved the cell values */
  drift?: number
  /** Rows that `drift` leaves untouched */
  lockedRows?: number[]
}>(), {
  x: 0,
  y: 0,
  width: 320,
  height: 160,
  rows: 8,
  columns: 16,
  color: 'var(--google-muted)',
  highlights: () => [],
  seed: 11,
  drift: 0,
  lockedRows: () => [],
})

const cells = computed(() => {
  const before = createRandom(props.seed)
  const after = createRandom(props.seed + 1000)
  return Array.from({ length: props.rows * props.columns }, (_, i) => ({
    row: Math.floor(i / props.columns),
    column: i % props.columns,
    before: before.next(),
    after: after.next(),
  }))
})

const cellWidth = computed(() => props.width / props.columns)
const rowHeight = computed(() => props.height / props.rows)
/** Space around a cell; shrinks with very small tables */
const inset = computed(() => Math.min(1.5, cellWidth.value * 0.2, rowHeight.value * 0.2))
const drift = useTween(() => props.drift, { duration: 1600 })

function shade(cell: { row: number, before: number, after: number }) {
  const t = props.lockedRows.includes(cell.row) ? 0 : drift.value
  return 0.08 + 0.5 * (cell.before + (cell.after - cell.before) * t)
}

const colorOf = (row: number) =>
  props.highlights.find(h => h.row === row && h.show !== false)?.color
</script>

<template>
  <g :transform="`translate(${x} ${y})`">
    <rect :width="width" :height="height" rx="6" fill="white" stroke="var(--stage-line)" />
    <rect
      v-for="cell in cells"
      :key="`${cell.row}-${cell.column}`"
      :x="cell.column * cellWidth + inset"
      :y="cell.row * rowHeight + inset"
      :width="cellWidth - 2 * inset"
      :height="rowHeight - 2 * inset"
      rx="2"
      :style="{ fill: colorOf(cell.row) ?? color, transition: 'fill 400ms ease' }"
      :opacity="colorOf(cell.row) ? 0.35 + shade(cell) : shade(cell) * 0.6"
    />
    <rect
      v-for="highlight in highlights"
      :key="highlight.row"
      x="-3"
      :y="highlight.row * rowHeight - 2"
      :width="width + 6"
      :height="rowHeight + 4"
      rx="5"
      fill="none"
      :stroke="highlight.color"
      stroke-width="2.5"
      :style="{ opacity: highlight.show === false ? 0 : 1, transition: 'opacity 400ms ease' }"
    />
  </g>
</template>
