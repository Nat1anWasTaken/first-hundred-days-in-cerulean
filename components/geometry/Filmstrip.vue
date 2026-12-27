<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'
import { STAGE } from '../stage/layout'
import FilmPicture from './FilmPicture.vue'
import { CELL, CELL_TOP, cellX } from './filmstrip'

/**
 * Four small pictures side by side. `focus` flies the camera into one cell until
 * it fills the slide, `null` shows all four. Content of the slots `cell-1` …
 * `cell-4` is drawn in normal stage coordinates; finished parts show their
 * closing picture by default.
 */
const props = withDefaults(defineProps<{
  focus?: 1 | 2 | 3 | 4 | null
  /** Number of parts already told */
  done: number
  /** The part being entered or left, drawn slightly larger */
  current?: number
}>(), { focus: null })

/** 0 = overview, 1 = cell fills the slide */
const zoom = useTween(() => props.focus ? 1 : 0, { duration: DURATION.slow })
/** Zooming out has to leave from the cell that was in focus */
const zoomedPart = shallowRef(props.focus ?? 1)
watch(() => props.focus, (focus) => {
  if (focus)
    zoomedPart.value = focus
}, { flush: 'sync' })

const camera = computed(() => {
  // Constant perceived speed: the visible width changes by a constant factor
  const width = STAGE.width * (CELL.width / STAGE.width) ** zoom.value
  const progress = (STAGE.width - width) / (STAGE.width - CELL.width)
  const k = STAGE.width / width
  return `scale(${k}) translate(${-cellX(zoomedPart.value - 1) * progress} ${-CELL_TOP * progress})`
})

const cellScale = CELL.width / STAGE.width
const parts = [1, 2, 3, 4] as const
const frameOpacity = computed(() => Math.max(1 - zoom.value * 1.6, 0))
const grow = (part: number) => part === props.current ? 1.06 : 1
</script>

<template>
  <g :transform="camera">
    <g
      v-for="part in parts"
      :key="part"
      :transform="`translate(${cellX(part - 1)} ${CELL_TOP})`"
    >
      <g :style="{ transform: `scale(${focus ? 1 : grow(part)})`, transformOrigin: `${CELL.width / 2}px ${CELL.height / 2}px`, transition: 'transform 500ms ease' }">
        <svg :width="CELL.width" :height="CELL.height" :viewBox="`0 0 ${STAGE.width} ${STAGE.height}`">
          <slot :name="`cell-${part}`" :scale="cellScale">
            <FilmPicture v-if="part <= done" :part="part" />
          </slot>
        </svg>
        <rect
          :width="CELL.width"
          :height="CELL.height"
          rx="8"
          fill="none"
          :stroke="part <= done || part === current ? 'var(--google-gray)' : 'var(--stage-line)'"
          :stroke-width="part === current ? 2 : 1.4"
          :opacity="frameOpacity"
        />
      </g>
    </g>
  </g>
</template>
