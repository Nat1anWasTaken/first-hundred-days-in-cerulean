<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'

/**
 * One bar of fixed length = all probability for the next token. `zoom` names a
 * segment (or several neighbours) that is enlarged to the full width while
 * keeping the proportions inside it. Illustration, not measured.
 */
export interface Segment {
  id: string
  label?: string
  /** Share of the whole bar; the shares of all segments add up to 1 */
  share: number
  color: string
  /** Segment labels are white unless the colour is light */
  darkText?: boolean
  dim?: boolean
}

const props = withDefaults(defineProps<{
  x?: number
  y?: number
  width?: number
  height?: number
  segments: Segment[]
  /** Ids to enlarge, empty for the whole bar */
  zoom?: string[]
  duration?: number
}>(), { x: 0, y: 0, width: 852, height: 64, zoom: () => [], duration: DURATION.move })

const shares = useTween(() => props.segments.map(s => s.share), { duration: props.duration })

/** Adds the left end of each segment, 0–1 */
function placed(segments: Segment[]) {
  let start = 0
  return segments.map((segment) => {
    const item = { ...segment, start }
    start += segment.share
    return item
  })
}

const layout = computed(() => placed(props.segments.map((segment, i) => ({ ...segment, share: shares.value[i] }))))

/** Left and right end of the enlarged part */
const zoomRange = useTween(() => {
  const chosen = placed(props.segments).filter(s => props.zoom.includes(s.id))
  if (!chosen.length)
    return [0, 1]
  const last = chosen[chosen.length - 1]
  return [chosen[0].start, last.start + last.share]
}, { duration: props.duration })

const visible = computed(() => {
  const [from, to] = zoomRange.value
  const at = (position: number) => Math.min(Math.max((position - from) / (to - from), 0), 1) * props.width
  return layout.value.map((segment) => {
    const left = at(segment.start)
    return { ...segment, left, width: Math.max(at(segment.start + segment.share) - left, 0) }
  })
})
</script>

<template>
  <g :transform="`translate(${x} ${y})`">
    <g v-for="segment in visible" :key="segment.id">
      <rect
        :x="segment.left + 1"
        :width="Math.max(segment.width - 2, 0)"
        :height="height"
        rx="5"
        :style="{ fill: segment.color, opacity: segment.dim ? 0.25 : 1, transition: 'fill 400ms ease, opacity 400ms ease' }"
      />
      <text
        v-if="segment.label"
        class="middle"
        :class="{ 'on-color': !segment.darkText }"
        :x="segment.left + segment.width / 2"
        :y="height / 2"
        dominant-baseline="central"
        font-size="24"
        font-weight="500"
        :style="{ opacity: segment.width > segment.label.length * 15 + 14 ? 1 : 0, transition: 'opacity 120ms ease' }"
      >{{ segment.label }}</text>
    </g>
    <!-- For brackets: the current position of every segment inside the bar -->
    <slot :visible="visible" />
  </g>
</template>
