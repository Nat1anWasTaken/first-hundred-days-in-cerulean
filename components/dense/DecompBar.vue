<script setup lang="ts">
import { computed } from 'vue'

/** Differences in BPB as bars to both sides of zero, e.g. two parts and their sum */
const props = defineProps<{
  title?: string
  items: Array<{ label: string, value: number, color: string, bold?: boolean }>
  domain: [number, number]
}>()

const HEIGHT = 135
/** Ends of the scale; the numbers stand outside the bars and need the space around it */
const SCALE = { left: 168, right: 370 }

const scale = (value: number) => {
  const [min, max] = props.domain
  return SCALE.left + (value - min) / (max - min) * (SCALE.right - SCALE.left)
}
const signed = (value: number) => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(3)}`

const top = computed(() => props.title ? 26 : 4)
const rows = computed(() => {
  const rowHeight = (HEIGHT - 4 - top.value) / props.items.length
  const barHeight = Math.min(18, rowHeight * 0.6)
  return props.items.map((item, i) => {
    const end = scale(item.value)
    return {
      ...item,
      y: top.value + (i + 0.5) * rowHeight,
      x: Math.min(end, scale(0)),
      width: Math.abs(end - scale(0)),
      barHeight,
      textX: end + (item.value < 0 ? -6 : 6),
    }
  })
})
</script>

<template>
  <svg class="dense-svg" :viewBox="`0 0 420 ${HEIGHT}`" role="img" :aria-label="title ?? '差距拆解'">
    <text v-if="title" class="strong" x="0" y="14">{{ title }}</text>
    <g v-for="row in rows" :key="row.label" :class="{ strong: row.bold }" :transform="`translate(0 ${row.y})`">
      <text x="0" y="4.5">{{ row.label }}</text>
      <rect :x="row.x" :y="-row.barHeight / 2" :width="row.width" :height="row.barHeight" :fill="row.color" />
      <text :class="{ end: row.value < 0 }" :x="row.textX" y="4.5">{{ signed(row.value) }}</text>
    </g>
    <line :x1="scale(0)" :x2="scale(0)" :y1="top" :y2="HEIGHT - 4" stroke="var(--google-gray)" />
  </svg>
</template>
