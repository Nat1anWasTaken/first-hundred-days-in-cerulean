<script setup lang="ts">
import type { StripCell } from './pictureStrip'
import { computed, shallowRef, watch } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'
import { STAGE } from './layout'
import { CAPTION, HEADING_OFFSET, stripLayout } from './pictureStrip'

/**
 * The map of a chapter: small pictures side by side, one per part, each in a
 * frame. `focus` flies the camera into one cell until it fills the slide,
 * `null` shows all of them. The slots `cell-1`, `cell-2`, … are drawn in normal
 * stage coordinates; without one, a finished part shows the slot `picture`.
 * With `done: 0` and no `current` the map is empty: it only shows how many
 * parts there are.
 */
const props = withDefaults(defineProps<{
  cells: readonly StripCell[]
  focus?: number | null
  /** Number of parts already told */
  done: number
  /** The part being entered or left, in a black frame */
  current?: number
  /** Show the captions of later parts too */
  captions?: boolean
  /** Above the pictures */
  heading?: string
  margin?: number
  gap?: number
}>(), { focus: null })

const layout = computed(() => stripLayout(props.cells.length, props.margin, props.gap))

/** 0 = overview, 1 = cell fills the slide */
const zoom = useTween(() => props.focus ? 1 : 0, { duration: DURATION.slow })
/** Zooming out has to leave from the cell that was in focus */
const zoomedPart = shallowRef(props.focus ?? 1)
watch(() => props.focus, (focus) => {
  if (focus)
    zoomedPart.value = focus
}, { flush: 'sync' })

const camera = computed(() => {
  const cell = layout.value
  // Constant perceived speed: the visible width changes by a constant factor
  const width = STAGE.width * (cell.width / STAGE.width) ** zoom.value
  const progress = (STAGE.width - width) / (STAGE.width - cell.width)
  const k = STAGE.width / width
  const { x, y } = cell.position(zoomedPart.value)
  return `scale(${k}) translate(${-x * progress} ${-y * progress})`
})

const parts = computed(() => props.cells.map((cell, i) => ({ ...cell, part: i + 1, ...layout.value.position(i + 1) })))
const labelOpacity = computed(() => Math.max(1 - zoom.value * 1.6, 0))
const isOpen = (part: number) => part <= props.done || part === props.current
</script>

<template>
  <g class="camera" :transform="camera">
    <text
      v-if="heading"
      class="t-title middle"
      :x="STAGE.width / 2"
      :y="layout.position(1).y - HEADING_OFFSET"
      :opacity="labelOpacity"
    >{{ heading }}</text>
    <g
      v-for="{ part, x, y, lines, note } in parts"
      :key="part"
      :transform="`translate(${x} ${y})`"
    >
      <svg :width="layout.width" :height="layout.height" :viewBox="`0 0 ${STAGE.width} ${STAGE.height}`">
        <slot :name="`cell-${part}`">
          <slot v-if="part <= done" name="picture" :part="part" />
        </slot>
      </svg>
      <!-- Drawn like the model boxes: dashed while there is nothing in it yet -->
      <rect
        :width="layout.width"
        :height="layout.height"
        rx="12"
        fill="none"
        :stroke="part === current ? 'var(--google-ink)' : 'var(--google-gray)'"
        :stroke-width="part === current ? 2.5 : 2"
        :stroke-dasharray="isOpen(part) ? undefined : '7 6'"
        :opacity="labelOpacity"
      />
      <text
        v-if="captions || isOpen(part)"
        class="t-label"
        :class="{ muted: current && part !== current }"
        :opacity="labelOpacity"
      >
        <tspan
          v-for="(line, i) in lines"
          :key="i"
          x="0"
          :y="layout.height + CAPTION.offset + i * CAPTION.lineHeight"
        >{{ line }}</tspan>
      </text>
      <text
        v-if="note && (captions || isOpen(part))"
        class="t-note muted"
        :y="layout.height + CAPTION.offset + lines.length * CAPTION.lineHeight"
        :opacity="labelOpacity"
      >{{ note }}</text>
    </g>
  </g>
</template>

<style scoped>
/* Otherwise the browser lays out every text again for each frame of the zoom */
.camera {
  text-rendering: geometricPrecision;
}
</style>
