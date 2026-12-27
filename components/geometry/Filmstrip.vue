<script setup lang="ts">
import type { FilmPart } from './filmstrip'
import { computed, shallowRef, watch } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'
import { STAGE } from '../stage/layout'
import FilmPicture from './FilmPicture.vue'
import { CAPTION, CELL, cellPosition, FILM_PARTS, FILM_QUESTIONS } from './filmstrip'

/**
 * Four small pictures side by side, each in a frame. `focus` flies the camera into one cell until
 * it fills the slide, `null` shows all four. Content of the slots `cell-1` …
 * `cell-4` is drawn in normal stage coordinates; finished parts show their
 * closing picture by default. The overview shows the question of every part
 * told so far and of the current one; later parts stay empty.
 */
const props = withDefaults(defineProps<{
  focus?: FilmPart | null
  /** Number of parts already told */
  done: number
  /** The part being entered or left, in a black frame */
  current?: FilmPart
}>(), { focus: null })

/** 0 = overview, 1 = cell fills the slide */
const zoom = useTween(() => props.focus ? 1 : 0, { duration: DURATION.slow })
/** Zooming out has to leave from the cell that was in focus */
const zoomedPart = shallowRef<FilmPart>(props.focus ?? 1)
watch(() => props.focus, (focus) => {
  if (focus)
    zoomedPart.value = focus
}, { flush: 'sync' })

const camera = computed(() => {
  // Constant perceived speed: the visible width changes by a constant factor
  const width = STAGE.width * (CELL.width / STAGE.width) ** zoom.value
  const progress = (STAGE.width - width) / (STAGE.width - CELL.width)
  const k = STAGE.width / width
  const { x, y } = cellPosition(zoomedPart.value)
  return `scale(${k}) translate(${-x * progress} ${-y * progress})`
})

const cellScale = CELL.width / STAGE.width
const cells = FILM_PARTS.map(part => ({ part, ...cellPosition(part) }))
const labelOpacity = computed(() => Math.max(1 - zoom.value * 1.6, 0))
</script>

<template>
  <g class="camera" :transform="camera">
    <g
      v-for="{ part, x, y } in cells"
      :key="part"
      :transform="`translate(${x} ${y})`"
    >
      <svg :width="CELL.width" :height="CELL.height" :viewBox="`0 0 ${STAGE.width} ${STAGE.height}`">
        <slot :name="`cell-${part}`" :scale="cellScale">
          <FilmPicture v-if="part <= done" :part="part" />
        </slot>
      </svg>
      <!-- Drawn like the model boxes: dashed while there is nothing in it yet -->
      <rect
        :width="CELL.width"
        :height="CELL.height"
        rx="12"
        fill="none"
        :stroke="part === current ? 'var(--google-ink)' : 'var(--google-gray)'"
        :stroke-width="part === current ? 2.5 : 2"
        :stroke-dasharray="part <= done || part === current ? undefined : '7 6'"
        :opacity="labelOpacity"
      />
      <text
        v-if="part <= done || part === current"
        class="t-label"
        :class="{ muted: current && part !== current }"
        :opacity="labelOpacity"
      >
        <tspan
          v-for="(line, i) in FILM_QUESTIONS[part]"
          :key="i"
          x="0"
          :y="CELL.height + CAPTION.offset + i * CAPTION.lineHeight"
        >{{ line }}</tspan>
      </text>
    </g>
  </g>
</template>

<style scoped>
/* Otherwise the browser lays out every text again for each frame of the zoom */
.camera {
  text-rendering: geometricPrecision;
}
</style>
